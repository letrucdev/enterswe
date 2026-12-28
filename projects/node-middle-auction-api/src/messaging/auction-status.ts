export const AUCTION_STATUSES = ['DRAFT', 'PUBLISHED', 'AWAITING_PAYMENT', 'SOLD', 'UNSOLD', 'CANCELLED'] as const;

export type AuctionStatus = (typeof AUCTION_STATUSES)[number];
