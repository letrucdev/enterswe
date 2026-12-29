import { z } from 'zod';
import { instantField, moneyField, sizeParam, textField } from '../common/fields.ts';
import { Auction } from './auction.entity.ts';

const MAX_STARTING_PRICE = 10_000_000_000;
const MAX_KEYWORD_LENGTH = 100;

/** BR-01 */
export const AuctionRequest = z
  .object({
    title: textField('Item name is required', Auction.TITLE_MAX, `At most ${Auction.TITLE_MAX} characters`),
    description: z
      .string('Description is required')
      .max(Auction.DESCRIPTION_MAX, `At most ${Auction.DESCRIPTION_MAX} characters`)
      .refine((text) => !text.includes('\0'), 'Description has a character that is not valid'),
    startingPrice: moneyField({ min: 10_000, max: MAX_STARTING_PRICE, step: 10_000 }),
    bidStep: moneyField({ min: 1_000, max: MAX_STARTING_PRICE, step: 1_000 }),
    startsAt: instantField('Start time is required, in ISO 8601 with a time zone'),
    endsAt: instantField('End time is required, in ISO 8601 with a time zone'),
  })
  .refine(({ bidStep, startingPrice }) => bidStep <= startingPrice, {
    path: ['bidStep'],
    error: 'The bid step cannot be more than the starting price',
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

const CURSOR_RULE = 'Use the next value of the previous page';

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
    .max(MAX_KEYWORD_LENGTH, `At most ${MAX_KEYWORD_LENGTH} characters`)
    .refine((text) => !text.includes('\0'), 'Keyword has a character that is not valid')
    .default(''),
  phase: z.enum(PHASES, 'Must be UPCOMING, LIVE or ENDED').default('LIVE'),
  cursor: TimeCursor.optional(),
  size: sizeParam,
});

export type SearchQuery = z.infer<typeof SearchQuery>;
