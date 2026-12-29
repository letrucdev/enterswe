import tseslint from 'typescript-eslint';

// #region rule
const forbid = (regex, message) => ({ 'no-restricted-imports': ['error', { patterns: [{ regex, message }] }] });

export default [
  { files: ['**/*.ts'], languageOptions: { parser: tseslint.parser } },
  { files: ['**/menu/*.ts'], rules: forbid('/stock/(?!index\\.ts$)', 'Import from stock/index.ts.') },
  { files: ['**/stock/*.ts'], rules: forbid('/menu/', 'The stock must not know the menu.') },
];
// #endregion rule
