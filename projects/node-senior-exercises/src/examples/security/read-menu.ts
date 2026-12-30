import { readFileSync } from 'node:fs';

// #region read
console.log(readFileSync('package.json', 'utf8').length > 0 ? 'read package.json' : 'empty');
// #endregion read
