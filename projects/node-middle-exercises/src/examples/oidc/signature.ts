// #region signature
import { generateKeyPairSync, sign, verify } from 'node:crypto';

const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });

const signature = sign('sha256', Buffer.from('Lan được giảm 10%'), privateKey);

const isReal = (text: string) => verify('sha256', Buffer.from(text), publicKey, signature);

console.log(isReal('Lan được giảm 10%'));
console.log(isReal('Lan được giảm 90%'));
// #endregion signature
