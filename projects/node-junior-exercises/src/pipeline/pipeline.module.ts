import { type MiddlewareConsumer, Module, type NestModule } from '@nestjs/common';
import { requestId } from './request-id.middleware.ts';
import { TicketController } from './ticket.controller.ts';

// #region module
@Module({ controllers: [TicketController] })
export class PipelineModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(requestId).forRoutes(TicketController);
  }
}
// #endregion module
