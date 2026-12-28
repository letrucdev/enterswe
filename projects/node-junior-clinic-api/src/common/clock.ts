/** Replaced in tests. A class instead of an interface, because Nest needs a value to inject by. */
export abstract class Clock {
  abstract now(): Date;
}

export class SystemClock extends Clock {
  now(): Date {
    return new Date();
  }
}
