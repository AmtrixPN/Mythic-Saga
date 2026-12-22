import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type { Plugin } from 'vite';
import { shipList, shipRegistry, shrinkCached, type RegistryAsset } from './shrink.ts';

/** The rest of the APK is about 6 MB, which leaves some room under the 50 MB limit. */
const ART_BUDGET_MB = 38;
const REGISTRY = 'docs/ASSET_REGISTRY.json';

/**
 * Ships WebP copies of the art (see shrink.ts) in the build and in the dev server alike, so what is
 * tested in development is what players get. `public/` and the registry file stay as ChatGPT delivers them.
 */
export function shrinkArt(): Plugin {
  let root = process.cwd();
  let outDir = 'dist';
  let building = false;
  const files = async () => shipList((JSON.parse(await fs.readFile(path.join(root, REGISTRY), 'utf8')) as { assets: RegistryAsset[] }).assets);

  return {
    name: 'mythic-shrink-art',
    enforce: 'pre',
    configResolved(c) { root = c.root; outDir = path.resolve(c.root, c.build.outDir); building = c.command === 'build'; },

    transform(code, id) {
      if (!id.split('?')[0].endsWith(REGISTRY)) return null;
      return { code: JSON.stringify(shipRegistry(JSON.parse(code))), map: null };
    },

    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = decodeURIComponent((req.url ?? '').split('?')[0]).replace(/^\//, '');
        if (!url.endsWith('.webp')) { next(); return; }
        void (async () => {
          const f = (await files()).find((x) => x.to === url);
          if (!f) { next(); return; }
          const body = await shrinkCached(root, f);
          res.setHeader('Content-Type', 'image/webp');
          res.setHeader('Cache-Control', 'no-cache');
          res.end(body);
        })().catch(next);
      });
    },

    // Vite has copied public/ by now: swap the originals in the output for the small copies.
    async closeBundle() {
      if (!building) return;
      const art = path.join(outDir, 'assets');
      const names = (await fs.readdir(art, { recursive: true })).map(String);
      await Promise.all(names.filter((n) => /(\.png|\.ttf|\.gitkeep)$/.test(n)).map((n) => fs.rm(path.join(art, n))));
      const todo = await files();
      let bytes = 0;
      const work = async () => {
        for (let f = todo.shift(); f; f = todo.shift()) {
          const body = await shrinkCached(root, f);
          const to = path.join(outDir, f.to);
          await fs.mkdir(path.dirname(to), { recursive: true });
          await fs.writeFile(to, body);
          bytes += body.length;
        }
      };
      await Promise.all(Array.from({ length: os.availableParallelism() }, work));
      const mb = bytes / 1e6;
      console.log(`art: ${mb.toFixed(1)} MB of WebP`);
      if (mb > ART_BUDGET_MB) this.warn(`art is over ${ART_BUDGET_MB} MB, so the APK is close to Zane's 50 MB download limit`);
    },
  };
}
