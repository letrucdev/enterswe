import { pbkdf2Sync } from 'node:crypto';

const drinks = Array.from({ length: 8_000 }, (_, i) => `drink ${i % 4_000}`);

// #region morning
function uniqueDrinks(names: string[]): string[] {
  const unique: string[] = [];
  for (const name of names) {
    if (!unique.includes(name)) unique.push(name);
  }
  return unique;
}

function signMenu(menu: string): string {
  return pbkdf2Sync(menu, 'salt', 500_000, 32, 'sha256').toString('hex');
}

function openCafe() {
  for (let i = 0; i < 20; i++) uniqueDrinks(drinks);
  signMenu('latte, mocha');
}
// #endregion morning

openCafe();
