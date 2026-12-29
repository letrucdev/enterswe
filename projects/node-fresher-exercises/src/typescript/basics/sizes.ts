const PRICES = { small: 25_000, large: 35_000 } as const;

type Size = keyof typeof PRICES; // 'small' | 'large'

function priceOf(size: Size): number {
  return PRICES[size];
}

console.log(priceOf('large'));
