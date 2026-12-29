// #region signature
import { generateKeyPairSync, sign, verify } from 'node:crypto';

const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });

const signature = sign('sha256', Buffer.from('Lan gets 10% off'), privateKey);

const isReal = (text: string) => verify('sha256', Buffer.from(text), publicKey, signature);

console.log(isReal('Lan gets 10% off'));
console.log(isReal('Lan gets 90% off'));
// #endregion signature
