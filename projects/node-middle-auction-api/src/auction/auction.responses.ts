import type { AuctionStatus } from '../messaging/auction-status.ts';
import type { Auction } from './auction.entity.ts';

export interface AuctionSummary {
  id: number;
  title: string;
  status: AuctionStatus;
  startingPrice: number;
  currentPrice: number | null;
  bidCount: number;
  startsAt: string;
  endsAt: string;
}

export interface AuctionResponse extends AuctionSummary {
  description: string;
  bidStep: number;
  depositAmount: number;
  minimumNextBid: number;
  highestBidderNo: number | null;
  originalEndsAt: string;
  version: number;
  cancelReason: string | null;
}

export function toSummary(auction: Auction): AuctionSummary {
  const { id, title, status, startingPrice, currentPrice, bidCount } = auction;
  return {
    id,
    title,
    status,
    startingPrice,
    currentPrice,
    bidCount,
    startsAt: auction.startsAt.toISOString(),
    endsAt: auction.endsAt.toISOString(),
  };
}

/** Lists its fields one by one, so the ids of the people never slip in. */
export function toAuctionResponse(auction: Auction): AuctionResponse {
  const { description, bidStep, depositAmount, minimumNextBid, highestBidderNo, version, cancelReason } = auction;
  return {
    ...toSummary(auction),
    description,
    bidStep,
    depositAmount,
    minimumNextBid,
    highestBidderNo,
    originalEndsAt: auction.originalEndsAt.toISOString(),
    version,
    cancelReason,
  };
}
