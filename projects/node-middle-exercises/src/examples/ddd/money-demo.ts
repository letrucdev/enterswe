import { Money } from './money.ts';

// #region main
const coffee = new Money(45_000);
const withFoam = coffee.plus(new Money(10_000));

console.log(withFoam.amount, coffee.amount);
console.log(withFoam.equals(new Money(55_000)));
console.log(withFoam === new Money(55_000));
// #endregion main
