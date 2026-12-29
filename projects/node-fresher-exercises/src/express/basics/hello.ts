import express from 'express';

export const app = express();
const drinks = [{ id: 1, name: 'Iced black coffee' }];

app.get('/api/drinks', (req, res) => {
  res.json(drinks);
});

// Open the port only when this file is run directly, not when a test imports it.
if (import.meta.main) {
  app.listen(3000, () => console.log('http://localhost:3000/api/drinks'));
}
