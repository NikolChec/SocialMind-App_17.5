import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'org.socialmind.childapp',
  appName: 'SocialMind',
  webDir: 'dist',
  ios: {
    // 'never' lets the WebView extend into the safe areas; CSS handles padding
    // so the body fills the entire screen — no white strip in dark mode.
    contentInset: 'never',
    // Neutral mid-dark background. In light mode this shows as nothing (covered
    // by body); in dark mode it matches the dark surface so safe-area chrome
    // doesn't flash white during scroll/keyboard.
    backgroundColor: '#0f172a',
  },
};

export default config;
