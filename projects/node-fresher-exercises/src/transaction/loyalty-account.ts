import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export class NotEnoughPointsError extends Error {}

@Entity('loyalty_account')
export class LoyaltyAccount {
  @PrimaryGeneratedColumn('identity', { type: 'bigint' })
  id!: number;

  @Column({ type: 'integer' })
  points!: number;

  deposit(points: number): void {
    this.points += points;
  }

  withdraw(points: number): void {
    if (points > this.points) {
      throw new NotEnoughPointsError(`Account ${this.id} has only ${this.points} points`);
    }
    this.points -= points;
  }
}
