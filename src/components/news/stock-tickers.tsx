import Script from 'next/script';
import type { DetailedHTMLProps, HTMLAttributes } from 'react';

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'tv-tickers': DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
        symbols: string;
        'hide-chart'?: boolean;
      };
    }
  }
}

/** https://www.tradingview.com/widget-docs/widgets/tickers/tickers/ */
const WIDGET_SCRIPT = 'https://widgets.tradingview-widget.com/w/vi_VN/tv-tickers.js';

const SYMBOLS = [
  'NASDAQ:NVDA',
  'NASDAQ:AMD',
  'NYSE:TSM',
  'NASDAQ:AVGO',
  'NASDAQ:MSFT',
  'NASDAQ:GOOGL',
  'NASDAQ:META',
  'NASDAQ:AMZN',
  'NASDAQ:ANT',
];

/** The label of TradingView has to stay: it is the condition for the free widget. */
export function StockTickers() {
  return (
    <section aria-label="Cổ phiếu công nghệ">
      <Script type="module" src={WIDGET_SCRIPT} />
      <div className="min-h-28">
        <tv-tickers symbols={SYMBOLS.join(',')} hide-chart />
      </div>
      <p className="mt-2 text-xs text-fd-muted-foreground">Giá có độ trễ, do TradingView cung cấp. Không phải khuyến nghị đầu tư.</p>
    </section>
  );
}
