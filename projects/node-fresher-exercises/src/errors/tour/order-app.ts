import express, { type ErrorRequestHandler } from 'express';

// #region class
export class SoldOutError extends Error {
  readonly drink: string;

  constructor(drink: string) {
    super(`${drink} is sold out`);
    this.drink = drink;
  }
}
// #endregion class

export const app = express();

app.post('/orders/:drink', (req) => {
  throw new SoldOutError(req.params.drink);
});

// #region handler
const toResponse: ErrorRequestHandler = (error: unknown, _req, res, next) => {
  if (res.headersSent) return next(error);
  if (error instanceof SoldOutError) {
    const problem = { status: 409, code: 'SOLD_OUT', detail: error.message };
    res.status(409).type('application/problem+json').json(problem);
    return;
  }
  console.error(error);
  res.status(500).json({ detail: 'Something went wrong' });
};
app.use(toResponse);
// #endregion handler
