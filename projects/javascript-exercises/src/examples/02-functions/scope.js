const shop = 'Breeze Cafe';

function greet() {
  const guest = 'An';
  if (shop) {
    const text = `${shop} welcomes ${guest}`;
    console.log(text);
  }
  console.log(typeof text);
}

greet();
console.log(typeof guest);
