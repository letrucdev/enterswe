/** A value object: no identity, never changes, and an invalid one cannot exist. The end does not belong to it. */
export class Period {
  readonly start: Date;
  readonly end: Date;

  constructor(start: Date, minutes: number) {
    if (Number.isNaN(start.getTime()) || !(minutes > 0)) {
      throw new RangeError('A period needs a start and a length');
    }
    this.start = start;
    this.end = new Date(start.getTime() + minutes * 60_000);
  }

  overlaps(other: Period): boolean {
    return this.start < other.end && other.start < this.end;
  }
}
