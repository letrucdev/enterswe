import type { AuctionEvent } from '../messaging/auction-event.ts';
import type { NoticeType } from './notice.entity.ts';

export interface NewNotice {
  userId: string;
  type: NoticeType;
  auctionId: number;
  offerId: number | null;
}

/** Who hears what about an event: the table of notices in spec.md. */
export function noticesFor(event: AuctionEvent): NewNotice[] {
  const { auctionId } = event;
  const to = (userId: string, type: NoticeType, offerId: number | null = null) => ({ userId, type, auctionId, offerId });
  switch (event.type) {
    case 'BidOvertaken':
      return [to(event.bidderId, 'OUTBID')];
    case 'PurchaseOffered':
      return [to(event.buyerId, event.role === 'WINNER' ? 'AUCTION_WON' : 'PURCHASE_INVITED', event.offerId)];
    case 'PurchaseExpired':
      return [to(event.buyerId, 'PURCHASE_EXPIRED', event.offerId)];
    case 'AuctionSold':
      return [to(event.sellerId, 'AUCTION_SOLD'), to(event.buyerId, 'AUCTION_SOLD')];
    case 'AuctionUnsold':
      return [to(event.sellerId, 'AUCTION_UNSOLD')];
    case 'AuctionCancelled':
      return [...(event.sellerId === null ? [] : [event.sellerId]), ...event.bidderIds].map((userId) =>
        to(userId, 'AUCTION_CANCELLED'),
      );
    case 'DepositRefunded':
      return [to(event.bidderId, 'DEPOSIT_REFUNDED')];
  }
}
