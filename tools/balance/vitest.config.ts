import { defineConfig } from 'vitest/config';

/** Balance tools for the campaign, run by hand: npm run balance:tune, npm run balance:playtime. */
export default defineConfig({ test: { environment: 'node', include: ['tools/balance/*.sim.ts'] } });
