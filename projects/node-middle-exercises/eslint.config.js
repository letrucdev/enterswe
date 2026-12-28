import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

// #region boundaries
const fromIndex = { regex: '^\\.\\./(ordering|loyalty)/(?!index\\.ts$)', message: 'Import from index.ts.' };

const boundaries = [
  {
    files: ['src/ordering/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ regex: '^\\.\\./loyalty/', message: 'Ordering must not know the stamp cards.' }] },
      ],
    },
  },
  { files: ['src/loyalty/**/*.ts'], rules: { 'no-restricted-imports': ['error', { patterns: [fromIndex] }] } },
];
// #endregion boundaries

export default defineConfig([
  {
    files: ['**/*.ts'],
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: { parserOptions: { projectService: true } },
  },
  ...boundaries,
  {
    // supertest types every response body as `any`.
    files: ['test/**/*.ts'],
    rules: { '@typescript-eslint/no-unsafe-assignment': 'off' },
  },
  globalIgnores(['dist/']),
]);
