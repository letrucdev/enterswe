import express from 'express';

export const app = express();

app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});
app.use(express.json());

app.post('/api/orders', (req, res) => {
  res.status(201).location('/api/orders/7').json(req.body);
});
