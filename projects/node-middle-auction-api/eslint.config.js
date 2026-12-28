import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

// #region boundaries
/** Which modules each module may use. See D-01 in plan.md. */
const MODULES = {
  auction: [],
  payment: ['auction'],
  deposit: ['auction', 'payment'],
  bidding: ['auction', 'deposit'],
  settlement: ['auction', 'payment', 'deposit', 'bidding'],
  live: ['auction'],
  notice: ['auction', 'live'],
};

const boundaries = Object.entries(MODULES).map(([name, allowed]) => {
  const forbidden = Object.keys(MODULES).filter((other) => other !== name && !allowed.includes(other));
  return {
    files: [`src/${name}/**/*.ts`],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { regex: `^\\.\\./(${forbidden.join('|')})/`, message: `The module ${name} must not depend on this module.` },
            { regex: `^\\.\\./(${Object.keys(MODULES).join('|')})/(?!index\\.ts$)`, message: 'Import from index.ts.' },
          ],
        },
      ],
    },
  };
});
// #endregion boundaries

/** What the modules share must not know any of them. */
const shared = {
  files: ['src/{auth,common,config,database,error,messaging,redis,telemetry,wake-up}/**/*.ts'],
  rules: {
    'no-restricted-imports': [
      'error',
      { patterns: [{ regex: `/(${Object.keys(MODULES).join('|')})/`, message: 'Shared code must not depend on a module.' }] },
    ],
  },
};

export default defineConfig([
  globalIgnores(['dist/', 'public/', 'load/']),
  {
    files: ['**/*.ts'],
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: { parserOptions: { projectService: true } },
  },
  ...boundaries,
  shared,
  {
    // supertest types every response body as `any`.
    files: ['test/**/*.ts'],
    rules: {
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-argument': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-return': 'off',
    },
  },
]);
