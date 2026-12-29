import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
  {
    files: ['**/*.js'],
    extends: [js.configs.recommended],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['**/*.ts'],
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: { parserOptions: { projectService: true } },
  },
  {
    // These examples show the traps on purpose.
    files: ['src/examples/**'],
    rules: {
      'no-unassigned-vars': 'off',
      'no-constant-binary-expression': 'off',
      'use-isnan': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
    },
  },
]);
