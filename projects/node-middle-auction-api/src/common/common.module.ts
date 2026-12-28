import { Global, Module } from '@nestjs/common';
import { Clock, DatabaseClock } from './clock.ts';

@Global()
@Module({ providers: [{ provide: Clock, useClass: DatabaseClock }], exports: [Clock] })
export class CommonModule {}
