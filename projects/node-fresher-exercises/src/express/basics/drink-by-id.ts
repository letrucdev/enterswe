import express from 'express';

export const app = express();
const drinks = [{ id: 1, name: 'Iced black coffee' }];

// #region routes
// Before /:id, which would also match the word "count".
app.get('/api/drinks/count', (req, res) => {
  res.json({ count: drinks.length });
});

app.get('/api/drinks/:id', (req, res) => {
  const drink = drinks.find(({ id }) => id === Number(req.params.id));
  if (drink) res.json(drink);
  else res.sendStatus(404);
});
// #endregion routes
