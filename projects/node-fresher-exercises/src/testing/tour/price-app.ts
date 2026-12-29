import express, { type Express } from 'express';

export type FindPrice = (drink: string) => Promise<number | undefined>;

export function createPriceApp(findPrice: FindPrice): Express {
  const app = express();
  app.get('/prices/:drink', async (req, res) => {
    const price = await findPrice(req.params.drink);
    if (price === undefined) {
      res.sendStatus(404);
      return;
    }
    res.json({ price });
  });
  return app;
}
