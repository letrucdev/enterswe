import { Router } from 'express';
import { BookQuery, BookRequest } from '../dto/book-dto.ts';
import { IdParams } from '../dto/fields.ts';
import type { BookService } from '../service/book-service.ts';

export function bookRoutes(service: BookService): Router {
  const router = Router();

  router.post('/', async (req, res) => {
    const book = await service.create(BookRequest.parse(req.body));
    res.status(201).location(`/api/books/${book.id}`).json(book);
  });

  router.get('/', async (req, res) => {
    res.json(await service.search(BookQuery.parse(req.query)));
  });

  router.get('/:id', async (req, res) => {
    res.json(await service.get(IdParams.parse(req.params).id));
  });

  router.put('/:id', async (req, res) => {
    res.json(await service.update(IdParams.parse(req.params).id, BookRequest.parse(req.body)));
  });

  return router;
}
