import { defineConfig, configDefaults } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    pool: 'threads',
    isolate: false,
    // Only unit tests in src/. The browser tests in e2e/ run with Playwright (npm run test:e2e).
    include: ['src/**/*.spec.ts'],
    exclude: [...configDefaults.exclude, 'e2e/**'],
  },
});