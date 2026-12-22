import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import registry from '../docs/ASSET_REGISTRY.json';

const STATUSES = registry.statuses;
const USABLE = ['delivered', 'approved', 'integrated'];

describe('asset registry', () => {
  it('has unique ids and paths', () => {
    const ids = registry.assets.map((a) => a.id);
    const paths = registry.assets.map((a) => a.path);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it('uses lowercase png paths (woff for fonts) under assets/ and valid statuses', () => {
    for (const a of registry.assets) {
      expect(a.path, a.id).toMatch(a.category === 'font' ? /^assets\/fonts\/[a-z0-9_.-]+\.woff2?$/ : /^assets\/[a-z0-9_/.-]+\.png$/);
      expect(STATUSES, a.id).toContain(a.status);
    }
  });

  it('has consistent animation sheet sizes', () => {
    for (const a of registry.assets) {
      if (!('animation' in a) || !a.animation) continue;
      expect(a.width, a.id).toBe(a.animation.frames * a.animation.frameWidth);
      expect(a.height, a.id).toBe(a.animation.frameHeight * (('rows' in a.animation && a.animation.rows) || 1));
    }
  });

  it('has a file on disk for every delivered asset', () => {
    const missing = registry.assets
      .filter((a) => USABLE.includes(a.status))
      .filter((a) => !fs.existsSync(path.join(__dirname, '..', 'public', a.path)))
      .map((a) => `${a.id} -> public/${a.path}`);
    expect(missing).toEqual([]);
  });

  it('lists every asset in ASSET_REQUESTS.md', () => {
    const md = fs.readFileSync(path.join(__dirname, '..', 'docs', 'ASSET_REQUESTS.md'), 'utf8');
    const unlisted = registry.assets.filter((a) => !md.includes(`\`${a.id}\``)).map((a) => a.id);
    expect(unlisted).toEqual([]);
  });
});
