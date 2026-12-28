import { z } from 'zod';
import { instantField, moneyField, sizeParam, textField } from '../common/fields.ts';
import { Auction } from './auction.entity.ts';

const MAX_STARTING_PRICE = 10_000_000_000;
const MAX_KEYWORD_LENGTH = 100;

/** BR-01 */
export const AuctionRequest = z
  .object({
    title: textField('Tên món hàng là bắt buộc', Auction.TITLE_MAX, `Tối đa ${Auction.TITLE_MAX} ký tự`),
    description: z
      .string('Mô tả là bắt buộc')
      .max(Auction.DESCRIPTION_MAX, `Tối đa ${Auction.DESCRIPTION_MAX} ký tự`)
      .refine((text) => !text.includes('\0'), 'Mô tả có ký tự không hợp lệ'),
    startingPrice: moneyField({ min: 10_000, max: MAX_STARTING_PRICE, step: 10_000 }),
    bidStep: moneyField({ min: 1_000, max: MAX_STARTING_PRICE, step: 1_000 }),
    startsAt: instantField('Giờ mở là bắt buộc, dạng ISO 8601 có múi giờ'),
    endsAt: instantField('Giờ kết thúc là bắt buộc, dạng ISO 8601 có múi giờ'),
  })
  .refine(({ bidStep, startingPrice }) => bidStep <= startingPrice, {
    path: ['bidStep'],
    error: 'Bước giá không lớn hơn giá khởi điểm',
  });

export type AuctionRequest = z.infer<typeof AuctionRequest>;

export const PHASES = ['UPCOMING', 'LIVE', 'ENDED'] as const;

export type Phase = (typeof PHASES)[number];

export interface TimeCursor {
  at: Date;
  id: number;
}

// #region cursor
/** The place of a row in a list sorted by time. The id decides between rows with the same time. */
export const encodeCursor = ({ at, id }: TimeCursor): string =>
  Buffer.from(`${at.toISOString()}|${id}`).toString('base64url');

const CURSOR_RULE = 'Dùng giá trị next của trang trước';

const TimeCursor = z.string().transform((text, context): TimeCursor => {
  const [at = '', id = ''] = Buffer.from(text, 'base64url').toString().split('|');
  if (!z.iso.datetime().safeParse(at).success || !/^\d{1,15}$/.test(id)) {
    context.addIssue(CURSOR_RULE);
    return z.NEVER;
  }
  return { at: new Date(at), id: Number(id) };
});
// #endregion cursor

export const SearchQuery = z.object({
  keyword: z
    .string()
    .max(MAX_KEYWORD_LENGTH, `Tối đa ${MAX_KEYWORD_LENGTH} ký tự`)
    .refine((text) => !text.includes('\0'), 'Từ khóa có ký tự không hợp lệ')
    .default(''),
  phase: z.enum(PHASES, 'Phải là UPCOMING, LIVE hoặc ENDED').default('LIVE'),
  cursor: TimeCursor.optional(),
  size: sizeParam,
});

export type SearchQuery = z.infer<typeof SearchQuery>;
