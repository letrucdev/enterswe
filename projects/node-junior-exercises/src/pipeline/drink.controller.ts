import { Body, Controller, Module, Post, StandardSchemaValidationPipe } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { z } from 'zod';

// #region schema
const NewDrink = z.object({ name: z.string().min(1), price: z.int().positive() });

@Controller('drinks')
export class DrinkController {
  @Post()
  add(@Body({ schema: NewDrink }) drink: z.infer<typeof NewDrink>) {
    return drink;
  }
}
// #endregion schema

// #region app-pipe
@Module({
  controllers: [DrinkController],
  providers: [{ provide: APP_PIPE, useValue: new StandardSchemaValidationPipe() }],
})
export class DrinkModule {}
// #endregion app-pipe
