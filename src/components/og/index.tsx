import { Logo } from '@/components/shell/logo';
import { appName } from '@/lib/shared';
import type { TrackGroup } from '@/lib/tracks';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { OgIcon } from './icon';
import { MONO, SANS } from './render';

/** The dark theme of `global.css`. The lines are lighter, a shared image is often shown small. */
const COLORS = { background: '#000', text: '#fafafa', muted: '#a0a0a0', description: '#b4b4b4', line: '#2a2a2a', icon: '#4a4a4a' };
const BORDER = `1px solid ${COLORS.line}`;
const MARGIN = 64;
const PADDING = 48;
const TITLE_SIZE = { short: 76, long: 66 };
const LONG_TITLE = 34;

/** The two vertical lines of the home page. */
function Frame({ children }: { children: ReactNode }) {
  return (
    <div style={{ display: 'flex', width: '100%', height: '100%', padding: `0 ${MARGIN}px`, background: COLORS.background, color: COLORS.text, fontFamily: SANS }}>
      <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%', borderLeft: BORDER, borderRight: BORDER, position: 'relative' }}>
        {children}
      </div>
    </div>
  );
}

export function SiteImage({ lines, groups }: { lines: string[]; groups: TrackGroup[] }) {
  return (
    <Frame>
      <div style={{ display: 'flex', flexDirection: 'column', height: 496, padding: `92px ${PADDING}px 0` }}>
        <div style={{ fontSize: 30, fontWeight: 600, letterSpacing: -0.6, color: COLORS.muted }}>{appName}</div>
        <div style={{ display: 'flex', flexDirection: 'column', marginTop: 34, fontSize: 72, fontWeight: 600, letterSpacing: -2.6, lineHeight: 1.14 }}>
          {lines.map((line) => <span key={line}>{line}</span>)}
        </div>
      </div>
      <div style={{ display: 'flex', position: 'absolute', right: 10, top: 44 }}>
        <Logo width={410} height={410} />
      </div>
      <div style={{ display: 'flex', flex: 1, borderTop: BORDER }}>
        {groups.map(({ title, icon }, index) => (
          <div key={title} style={{ display: 'flex', flex: 1, flexDirection: 'column', justifyContent: 'center', gap: 12, paddingLeft: 24, borderLeft: index > 0 ? BORDER : 'none' }}>
            <OgIcon icon={icon} size={30} color={COLORS.text} strokeWidth={1.5} />
            <div style={{ fontSize: 23, fontWeight: 600 }}>{title}</div>
          </div>
        ))}
      </div>
    </Frame>
  );
}

interface PageImageProps {
  /** Where the page is, such as its track and its level. */
  trail: string[];
  title: string;
  description?: string;
  icon: LucideIcon;
  note?: string;
}

export function PageImage({ trail, title, description, icon, note }: PageImageProps) {
  const fontSize = title.length > LONG_TITLE ? TITLE_SIZE.long : TITLE_SIZE.short;
  return (
    <Frame>
      <div style={{ display: 'flex', position: 'absolute', right: 0, bottom: 100, width: 290, height: 290, overflow: 'hidden' }}>
        <OgIcon icon={icon} size={340} color={COLORS.icon} strokeWidth={0.6} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', height: 530, padding: `64px ${PADDING}px 0` }}>
        <div style={{ fontFamily: MONO, fontSize: 26, color: COLORS.muted }}>{trail.join(' / ')}</div>
        <div style={{ marginTop: 28, fontSize, fontWeight: 600, letterSpacing: -2.4, lineHeight: 1.16, textWrap: 'balance' }}>{title}</div>
        {/* Not balanced: with `lineClamp`, `next/og` narrows the text until it is cut off. */}
        {description && (
          <div style={{ display: 'block', lineClamp: 4, marginTop: 28, width: 680, fontSize: 31, lineHeight: 1.45, color: COLORS.description }}>{description}</div>
        )}
      </div>
      <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'space-between', padding: `0 ${PADDING}px`, borderTop: BORDER }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 30, fontWeight: 600, letterSpacing: -0.6 }}>
          <Logo width={50} height={50} />
          {appName}
        </div>
        {note && <div style={{ fontSize: 24, color: COLORS.muted }}>{note}</div>}
      </div>
    </Frame>
  );
}
