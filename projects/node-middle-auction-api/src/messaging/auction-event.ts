import type { AuctionStatus } from './auction-status.ts';

/** The contract of the topic auction-state, and of the event `auction` in realtime.md. */
export interface AuctionState {
  auctionId: number;
  version: number;
  status: AuctionStatus;
  currentPrice: number | null;
  minimumNextBid: number;
  highestBidderNo: number | null;
  bidCount: number;
  endsAt: string;
}

/** The contract of the topic auction-events. People appear only by their id. */
export type AuctionEvent =
  | { type: 'BidOvertaken'; auctionId: number; bidderId: string }
  | { type: 'PurchaseOffered'; auctionId: number; offerId: number; buyerId: string; role: 'WINNER' | 'RUNNER_UP' }
  | { type: 'PurchaseExpired'; auctionId: number; offerId: number; buyerId: string }
  | { type: 'AuctionSold'; auctionId: number; sellerId: string; buyerId: string }
  | { type: 'AuctionUnsold'; auctionId: number; sellerId: string }
  | { type: 'AuctionCancelled'; auctionId: number; sellerId: string | null; bidderIds: string[] }
  | { type: 'DepositRefunded'; auctionId: number; bidderId: string };
