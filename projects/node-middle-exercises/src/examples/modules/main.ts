import { Menu } from './menu/menu.ts';
import { Stock } from './stock/index.ts';

// #region main
const stock = new Stock();
new Menu(stock);
stock.takeLast('bánh sừng bò');
// #endregion main
