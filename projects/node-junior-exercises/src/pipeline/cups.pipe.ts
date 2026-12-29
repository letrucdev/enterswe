import { BadRequestException, Injectable, type PipeTransform } from '@nestjs/common';

// #region pipe
@Injectable()
export class CupsPipe implements PipeTransform<unknown, number> {
  transform(value: unknown): number {
    console.log('4. pipe');
    const cups = Number(value);
    if (!Number.isInteger(cups) || cups < 1) {
      throw new BadRequestException('cups must be a whole number, 1 or more');
    }
    return cups;
  }
}
// #endregion pipe
