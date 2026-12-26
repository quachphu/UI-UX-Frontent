const expo = require('eslint-config-expo/flat');

module.exports = [
  ...expo,
  { ignores: ['dist/**', 'dist-web/**', 'coverage/**', 'playwright-report/**', 'test-results/**', '.expo/**', 'expo-env.d.ts'] },
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'import/no-named-as-default': 'off',
      'no-console': ['error', { allow: ['warn', 'error'] }],
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    },
  },
  {
    // The rules of a trip are plain functions. They must not know about screens, storage or the network.
    files: ['src/domain/*.ts'],
    rules: { 'no-restricted-imports': ['error', { patterns: ['react*', 'expo*', '@/data/*', '@/components/*', '@/features/*', '@/app/*', '@/lib/*'] }] },
  },
  { files: ['e2e/**/*.ts'], rules: { 'react-hooks/rules-of-hooks': 'off' } },
  { files: ['**/*.test.{ts,tsx}', 'jest.setup.ts'], languageOptions: { globals: require('globals').jest }, rules: { 'import/first': 'off', '@typescript-eslint/no-require-imports': 'off' } },
];
