import type { ExpoConfig } from 'expo/config';

const env = (process.env.APP_ENV ?? 'development') as 'development' | 'preview' | 'production';
const suffix = { development: '.dev', preview: '.preview', production: '' }[env];
const name = { development: 'Tomotabi Dev', preview: 'Tomotabi Preview', production: 'Tomotabi' }[env];
const projectId = process.env.EAS_PROJECT_ID;
const site = process.env.EXPO_PUBLIC_SITE_HOST;

const config: ExpoConfig = {
  name,
  slug: 'tomotabi',
  owner: process.env.EXPO_OWNER || undefined,
  version: '1.0.0',
  scheme: 'tomotabi',
  orientation: 'default',
  userInterfaceStyle: 'automatic',
  icon: './assets/images/icon.png',
  // "sdkVersion" lets a preview open in Expo Go. Store builds use the fingerprint of the native code.
  runtimeVersion: { policy: env === 'production' ? 'fingerprint' : 'sdkVersion' },
  updates: projectId ? { url: `https://u.expo.dev/${projectId}`, fallbackToCacheTimeout: 0 } : undefined,
  assetBundlePatterns: ['**/*'],
  ios: {
    bundleIdentifier: `app.tomotabi${suffix}`,
    supportsTablet: true,
    associatedDomains: site ? [`applinks:${site}`] : undefined,
    config: { usesNonExemptEncryption: false },
    infoPlist: { CADisableMinimumFrameDurationOnPhone: true },
    privacyManifests: {
      NSPrivacyTracking: false,
      NSPrivacyAccessedAPITypes: [{ NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryUserDefaults', NSPrivacyAccessedAPITypeReasons: ['CA92.1'] }],
    },
  },
  android: {
    package: `app.tomotabi${suffix}`,
    adaptiveIcon: { foregroundImage: './assets/images/icon-android.png', backgroundColor: '#165E83' },
    allowBackup: false,
    blockedPermissions: ['android.permission.RECORD_AUDIO'],
    intentFilters: site ? [{ action: 'VIEW', autoVerify: true, data: [{ scheme: 'https', host: site, pathPrefix: '/join' }], category: ['BROWSABLE', 'DEFAULT'] }] : undefined,
  },
  web: { output: 'single', favicon: './assets/images/icon.png' },
  plugins: [
    'expo-router',
    'expo-localization',
    'expo-secure-store',
    'expo-asset',
    'expo-image',
    ['expo-font', { fonts: ['./assets/fonts/ZenMaruGothic-Regular.ttf', './assets/fonts/ZenMaruGothic-Medium.ttf', './assets/fonts/ZenMaruGothic-Bold.ttf'] }],
    ['expo-splash-screen', { image: './assets/images/splash.png', imageWidth: 120, backgroundColor: '#F3F7F9', dark: { image: './assets/images/splash.png', backgroundColor: '#000000' } }],
    ['expo-camera', { cameraPermission: 'The camera reads trip codes and takes photos of receipts.', recordAudioAndroid: false }],
    ['expo-image-picker', { photosPermission: 'Pick photos to share with your group.', microphonePermission: false }],
    ['expo-location', { locationWhenInUsePermission: 'Your location is used for directions, and for your group only when you share it.' }],
    ['expo-local-authentication', { faceIDPermission: 'Face ID opens the app and your travel documents.' }],
    ['expo-notifications', { color: '#165E83' }],
    'expo-status-bar',
  ],
  experiments: { typedRoutes: false, reactCompiler: true },
  extra: { env, eas: projectId ? { projectId } : undefined },
};

export default config;
