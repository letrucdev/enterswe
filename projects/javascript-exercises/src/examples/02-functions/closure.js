function createCounter() {
  let sold = 0;
  return () => {
    sold += 1;
    return sold;
  };
}

const sellCoffee = createCounter();
const sellTea = createCounter();
console.log(sellCoffee(), sellCoffee(), sellTea());
