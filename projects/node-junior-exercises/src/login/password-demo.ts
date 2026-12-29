import { PasswordHasher } from '@nestjs/authentication';

// #region password
const hasher = new PasswordHasher();
const stored = await hasher.hash('milk-coffee');

console.log(stored);
console.log(await hasher.verify('milk-coffee', stored));
console.log(await hasher.verify('wrong-password', stored));
// #endregion password
