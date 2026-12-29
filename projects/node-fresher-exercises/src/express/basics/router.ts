import express, { Router } from 'express';

const drinks = Router();
drinks.get('/', (req, res) => {
  res.send('all drinks');
});
drinks.get('/:id', (req, res) => {
  res.send(`drink number ${req.params.id}`);
});

export const app = express();
app.use('/api/drinks', drinks);
