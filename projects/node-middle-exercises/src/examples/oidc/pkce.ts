import { createHash, randomBytes } from 'node:crypto';

// #region pkce
export const newVerifier = () => randomBytes(32).toString('base64url');

export const challengeOf = (verifier: string) => createHash('sha256').update(verifier).digest('base64url');
// #endregion pkce

if (import.meta.main) {
  const verifier = 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk';
  console.log('verifier: ', verifier);
  console.log('challenge:', challengeOf(verifier));
}
