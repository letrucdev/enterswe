import { Router } from 'express';
import { IdParams } from '../dto/fields.ts';
import { MemberRequest, MemberStatusRequest } from '../dto/member-dto.ts';
import type { MemberService } from '../service/member-service.ts';

export function memberRoutes(service: MemberService): Router {
  const router = Router();

  router.post('/', async (req, res) => {
    const member = await service.create(MemberRequest.parse(req.body));
    res.status(201).location(`/api/members/${member.id}`).json(member);
  });

  router.get('/:id', async (req, res) => {
    res.json(await service.get(IdParams.parse(req.params).id));
  });

  router.put('/:id/status', async (req, res) => {
    const { status } = MemberStatusRequest.parse(req.body);
    res.json(await service.changeStatus(IdParams.parse(req.params).id, status));
  });

  return router;
}
