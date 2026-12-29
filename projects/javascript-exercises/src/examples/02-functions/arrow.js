const double = (price) => price * 2;
const label = (drink, price) => {
  const text = `${drink}: ${price} VND`;
  return text;
};
const asItem = (name) => ({ name });

console.log(double(29000));
console.log(label('Peach tea', 35000));
console.log(asItem('Iced black coffee'));
