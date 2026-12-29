import express from 'express';
import { z } from 'zod';

const Order = z.object({ drink: z.string(), cups: z.int().min(1, 'At least 1 cup') });

export const app = express();
app.use(express.json());

app.post('/api/orders', (req, res) => {
  const result = Order.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ errors: result.error.issues.map((issue) => issue.message) });
    return;
  }
  res.status(201).json(result.data);
});
