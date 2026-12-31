// Prints the menu as a list, one drink in each line.
import { menu } from '../src/bill.js';

for (const [drink, price] of Object.entries(menu)) console.log(`${drink}: ${price} VND`);
