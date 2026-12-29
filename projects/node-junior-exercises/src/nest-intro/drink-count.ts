import { Injectable, Module } from '@nestjs/common';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MenuItem } from '../menu/menu-item.entity.ts';

// #region repository
@Injectable()
export class DrinkCount {
  constructor(@InjectRepository(MenuItem) private readonly items: Repository<MenuItem>) {}

  count(): Promise<number> {
    return this.items.count();
  }
}

@Module({ imports: [TypeOrmModule.forFeature([MenuItem])], providers: [DrinkCount] })
export class DrinkCountModule {}
// #endregion repository
