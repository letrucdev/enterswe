import { Module } from '@nestjs/common';
import { SpecialController } from './special.controller.ts';
import { SpecialService } from './special.service.ts';

// #region module
@Module({
  controllers: [SpecialController],
  providers: [SpecialService],
  exports: [SpecialService],
})
export class SpecialModule {}
// #endregion module
