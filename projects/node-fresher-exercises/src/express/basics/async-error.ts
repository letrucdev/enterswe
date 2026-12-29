import express from 'express';

export const app = express();

app.get('/api/stock', async () => {
  await Promise.reject(new Error('lost the database connection'));
});
