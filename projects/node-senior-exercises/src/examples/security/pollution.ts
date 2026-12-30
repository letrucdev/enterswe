type Settings = Record<string, unknown>;

// #region merge
function merge(target: Settings, source: Settings): Settings {
  for (const key in source) {
    const value = source[key];
    if (typeof value === 'object' && value !== null) {
      target[key] = merge((target[key] ?? {}) as Settings, value as Settings);
    } else target[key] = value;
  }
  return target;
}
// #endregion merge

// #region attack
const body = '{ "__proto__": { "isAdmin": true } }';
merge({}, JSON.parse(body) as Settings);

const guest: { name: string; isAdmin?: boolean } = { name: 'Binh' };
console.log(guest.isAdmin);
// #endregion attack
