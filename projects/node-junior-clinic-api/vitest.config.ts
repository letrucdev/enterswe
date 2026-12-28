import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: [
      { test: { name: 'unit', include: ['test/unit/**/*.test.ts'] } },
      {
        test: {
          name: 'integration',
          include: ['test/integration/**/*.test.ts'],
          globalSetup: 'test/support/start-postgres.ts',
          setupFiles: 'test/support/environment.ts',
          // One file at a time: every file clears the same test database.
          fileParallelism: false,
          hookTimeout: 60_000,
        },
      },
    ],
  },
});
