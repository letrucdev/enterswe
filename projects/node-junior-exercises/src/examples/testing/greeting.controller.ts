import { Controller, Get } from '@nestjs/common';
import { Greeter } from './greeter.ts';

@Controller('greeting')
export class GreetingController {
  constructor(private readonly greeter: Greeter) {}

  @Get()
  greeting() {
    return { text: this.greeter.greet() };
  }
}
