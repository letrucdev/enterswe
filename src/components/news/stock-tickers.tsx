'use client';
import { useSite } from '@/components/site-context';
import { languages } from '@/lib/languages';
import { useReducedMotion } from 'motion/react';
import { Pause, Play } from 'lucide-react';
import Script from 'next/script';
import { useState, type DetailedHTMLProps, type HTMLAttributes } from 'react';

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'tv-ticker-tape': DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
        symbols: string;
        'hide-chart'?: boolean;
        'disable-scroll'?: boolean;
      };
    }
  }
}

/** https://www.tradingview.com/widget-docs/widgets/tickers/ticker-tape/ */
const getWidgetScript = (language: string) => `https://widgets.tradingview-widget.com/w/${language}/tv-ticker-tape.js`;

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
  const { lang, t: { stocks } } = useSite();
  const reducedMotion = useReducedMotion();
  const [choice, setChoice] = useState<boolean>();
  const playing = choice ?? !reducedMotion;
  const ControlIcon = playing ? Pause : Play;
  return (
    <section aria-label={stocks.label}>
      <Script type="module" src={getWidgetScript(languages[lang].tradingView)} />
      <div className="min-h-28">
        <tv-ticker-tape symbols={SYMBOLS.join(',')} hide-chart disable-scroll={!playing} />
      </div>
      <div className="mt-2 flex items-start justify-between gap-4 text-xs text-fd-muted-foreground">
        <p>{stocks.note}</p>
        <button type="button" onClick={() => setChoice(!playing)} className="-my-2 flex shrink-0 items-center gap-1.5 py-2 transition-colors hover:text-fd-foreground">
          <ControlIcon className="size-3.5" aria-hidden />
          {playing ? stocks.stop : stocks.play}
        </button>
      </div>
    </section>
  );
}
