import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

// #region category
@Entity('category')
export class Category {
  @PrimaryGeneratedColumn('identity', { type: 'bigint' })
  id!: number;

  @Column({ type: 'varchar', length: 60 })
  name!: string;
}
// #endregion category

// #region drink
@Entity('drink')
export class Drink {
  @PrimaryGeneratedColumn('identity', { type: 'bigint' })
  id!: number;

  @ManyToOne(() => Category, { nullable: false })
  @JoinColumn({ name: 'category_id' })
  category!: Category;

  @Column({ type: 'varchar', length: 80 })
  name!: string;

  @Column({ type: 'integer' })
  price!: number;
}
// #endregion drink
