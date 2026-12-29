const shop = 'Quán Gió';

function greet() {
  const guest = 'An';
  if (shop) {
    const text = `${shop} chào ${guest}`;
    console.log(text);
  }
  console.log(typeof text);
}

greet();
console.log(typeof guest);
