import express, { type ErrorRequestHandler } from 'express';

export const app = express();

app.get('/stock/:drink', (req) => {
  throw new Error(`Cannot read ${req.params.drink} from server 10.0.0.5`);
});

const hideDetails: ErrorRequestHandler = (error: unknown, _req, res, next) => {
  if (res.headersSent) return next(error);
  console.error(error);
  res.status(500).json({ detail: 'Something went wrong' });
};
app.use(hideDetails);
