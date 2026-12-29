import express, { Router } from 'express';

const drinks = Router();
drinks.get('/', (req, res) => {
  res.send('mọi món');
});
drinks.get('/:id', (req, res) => {
  res.send(`món số ${req.params.id}`);
});

export const app = express();
app.use('/api/drinks', drinks);
