import { PasswordHasher } from '@nestjs/authentication';

// #region password
const hasher = new PasswordHasher();
const stored = await hasher.hash('ca-phe-sua');

console.log(stored);
console.log(await hasher.verify('ca-phe-sua', stored));
console.log(await hasher.verify('mat-khau-sai', stored));
// #endregion password
