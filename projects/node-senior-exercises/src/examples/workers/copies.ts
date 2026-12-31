// #region copies
class Drink {
  name = 'latte';
  label() {
    return this.name.toUpperCase();
  }
}

const copy = structuredClone(new Drink());
console.log(copy, copy instanceof Drink);
// #endregion copies

// #region transfer
const photo = new ArrayBuffer(8);
const moved = structuredClone(photo, { transfer: [photo] });
console.log(photo.byteLength, moved.byteLength);
// #endregion transfer
