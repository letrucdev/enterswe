import express, { type Express } from 'express';

interface CafeTable {
  id: number;
  seats: number;
  occupied: boolean;
}

export function createTableApp(tables: CafeTable[]): Express {
  const app = express();
  app.use(express.json());

  app.get('/api/tables', (req, res) => {
    const guests = Number(req.query.guests ?? 1);
    res.json(tables.filter((table) => !table.occupied && table.seats >= guests));
  });

  app.get('/api/tables/:id', (req, res) => {
    const table = tables.find(({ id }) => id === Number(req.params.id));
    if (!table) {
      res.sendStatus(404);
      return;
    }
    res.json(table);
  });

  app.put('/api/tables/:id/occupancy', (req, res) => {
    const table = tables.find(({ id }) => id === Number(req.params.id));
    if (!table) {
      res.sendStatus(404);
      return;
    }
    const { occupied } = req.body as { occupied: boolean };
    table.occupied = occupied;
    res.json(table);
  });

  return app;
}
