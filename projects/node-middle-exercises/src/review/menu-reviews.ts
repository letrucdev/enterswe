import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

export interface ItemWithReviews {
  id: number;
  name: string;
  reviews: { stars: number; comment: string }[];
}

const NEWEST = 2;

@Injectable()
export class MenuReviews {
  constructor(private readonly dataSource: DataSource) {}

  /** One query for the whole menu. LATERAL runs the inner query per item, which reads two rows of the index. */
  findAll(): Promise<ItemWithReviews[]> {
    return this.dataSource.query<ItemWithReviews[]>(MENU_WITH_REVIEWS, [NEWEST]);
  }
}

export const MENU_WITH_REVIEWS = `
  SELECT item.id, item.name, newest.reviews
  FROM menu_item item
  CROSS JOIN LATERAL (
    SELECT coalesce(json_agg(json_build_object('stars', r.stars, 'comment', r.comment) ORDER BY r.id DESC), '[]') AS reviews
    FROM (SELECT id, stars, comment FROM review WHERE item_id = item.id ORDER BY id DESC LIMIT $1) r
  ) newest
  ORDER BY item.name, item.id`;
