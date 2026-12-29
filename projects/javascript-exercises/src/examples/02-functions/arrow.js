const double = (price) => price * 2;
const label = (drink, price) => {
  const text = `${drink}: ${price}đ`;
  return text;
};
const asItem = (name) => ({ name });

console.log(double(29000));
console.log(label('Trà đào', 35000));
console.log(asItem('Đen đá'));
