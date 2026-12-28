import { Router } from 'express';
import { IdParams } from '../dto/fields.ts';
import { LoanQuery, LoanRequest } from '../dto/loan-dto.ts';
import type { LoanService } from '../service/loan-service.ts';

export function loanRoutes(service: LoanService): Router {
  const router = Router();

  router.post('/', async (req, res) => {
    res.status(201).json(await service.borrow(LoanRequest.parse(req.body)));
  });

  router.get('/', async (req, res) => {
    res.json(await service.search(LoanQuery.parse(req.query)));
  });

  router.post('/:id/return', async (req, res) => {
    res.json(await service.returnBook(IdParams.parse(req.params).id));
  });

  return router;
}
