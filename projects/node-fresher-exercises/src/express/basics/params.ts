import express from 'express';

export const app = express();

app.get('/api/tables/:id', (req, res) => {
  if (req.params.id !== '1') {
    res.sendStatus(404);
    return;
  }
  res.json({ id: req.params.id, view: req.query.view });
});
