import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    setupFiles: 'test/support/setup.ts',
    projects: [
      { extends: true, test: { name: 'unit', include: ['test/unit/**/*.test.ts'] } },
      {
        extends: true,
        test: {
          name: 'integration',
          include: ['test/integration/**/*.test.ts'],
          globalSetup: 'test/support/start-postgres.ts',
          hookTimeout: 60_000,
          // A busy machine needs more than the default five seconds.
          testTimeout: 30_000,
        },
      },
    ],
  },
});
