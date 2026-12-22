import type { CapacitorConfig } from '@capacitor/cli';

/** Android app wrapper. Build steps are in docs/ANDROID.md. */
const config: CapacitorConfig = {
  appId: 'com.mythicsaga.game',
  appName: 'Mythic Saga',
  webDir: 'dist',
  backgroundColor: '#0b1420',
  android: { allowMixedContent: false },
};

export default config;
