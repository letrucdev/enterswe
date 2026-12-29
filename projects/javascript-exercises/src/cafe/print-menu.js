import { loadMenu } from './load-menu.js';

// The path is relative to this file, not to the folder where node was started.
const menu = await loadMenu(new URL('menu.json', import.meta.url));
console.log(menu.map(({ name }) => name));
