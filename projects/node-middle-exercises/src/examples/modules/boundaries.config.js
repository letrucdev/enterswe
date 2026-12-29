import tseslint from 'typescript-eslint';

// #region rule
export default [
  {
    files: ['src/examples/modules/menu/**/*.ts'],
    languageOptions: { parser: tseslint.parser },
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ regex: '/stock/(?!index\\.ts$)', message: 'Import from stock/index.ts.' }] },
      ],
    },
  },
];
// #endregion rule
