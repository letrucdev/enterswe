import { useId } from 'react';
import { layoutGraph } from './graph';
import { layoutSequence } from './sequence';
import { textWidth } from './text';
import { UmlViewer } from './viewer';

const PREFIX = {
  usecase: 'uc', sequence: 'sd', class: 'cd', erd: 'erd', package: 'pkg', activity: 'act', state: 'stm',
  component: 'cmp', deployment: 'dep', flow: 'flow',
} as const;

function Markers({ uid }: { uid: string }) {
  const common = { orient: 'auto-start-reverse', markerUnits: 'userSpaceOnUse' as const };
  return (
    <defs>
      <marker id={`${uid}-open`} {...common} viewBox="0 0 12 12" refX="11" refY="6" markerWidth="12" markerHeight="12"><path d="M1 1L11 6L1 11" className="uml-line" /></marker>
      <marker id={`${uid}-solid`} {...common} viewBox="0 0 12 12" refX="11" refY="6" markerWidth="12" markerHeight="12"><path d="M1 1.5L11 6L1 10.5Z" className="uml-solid" /></marker>
      <marker id={`${uid}-triangle`} {...common} viewBox="0 0 16 16" refX="15" refY="8" markerWidth="16" markerHeight="16"><path d="M1 1L15 8L1 15Z" className="uml-paper" /></marker>
      <marker id={`${uid}-diamond`} {...common} viewBox="0 0 20 12" refX="19" refY="6" markerWidth="20" markerHeight="12"><path d="M1 6L10 1L19 6L10 11Z" className="uml-paper" /></marker>
      <marker id={`${uid}-diamond-filled`} {...common} viewBox="0 0 20 12" refX="19" refY="6" markerWidth="20" markerHeight="12"><path d="M1 6L10 1L19 6L10 11Z" className="uml-solid" /></marker>
      <marker id={`${uid}-one`} {...common} viewBox="0 0 20 16" refX="19" refY="8" markerWidth="20" markerHeight="16"><path d="M8 2V14M13 2V14" className="uml-line" /></marker>
      <marker id={`${uid}-zero-one`} {...common} viewBox="0 0 24 16" refX="23" refY="8" markerWidth="24" markerHeight="16"><circle cx="7" cy="8" r="4.5" className="uml-paper" /><path d="M16 2V14" className="uml-line" /></marker>
      <marker id={`${uid}-many`} {...common} viewBox="0 0 20 16" refX="19" refY="8" markerWidth="20" markerHeight="16"><path d="M8 8L19 2M8 8L19 14M6 2V14" className="uml-line" /></marker>
      <marker id={`${uid}-zero-many`} {...common} viewBox="0 0 24 16" refX="23" refY="8" markerWidth="24" markerHeight="16"><circle cx="7" cy="8" r="4.5" className="uml-paper" /><path d="M12 8L23 2M12 8L23 14" className="uml-line" /></marker>
    </defs>
  );
}

export interface UmlProps {
  kind: keyof typeof PREFIX;
  title: string;
  /** One sentence that says what the diagram shows, read by screen readers and shown as the caption. */
  caption: string;
  code: string;
}

export function Uml({ kind, title, caption, code }: UmlProps) {
  const uid = `u${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const { width, height, content } = kind === 'sequence' ? layoutSequence(code, uid) : layoutGraph(code, uid, kind === 'usecase');
  const tag = `${PREFIX[kind]}  ${title}`;
  const tabWidth = textWidth(tag) * 1.08 + 28;
  const w = Math.ceil(Math.max(width, tabWidth + 24));
  const h = Math.ceil(height);
  const offset = (w - width) / 2;
  return (
    <UmlViewer caption={caption} title={title} width={w}>
      <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} role="img" aria-label={`${title}. ${caption}`} className="uml">
        <Markers uid={uid} />
        <rect x={0.5} y={0.5} width={w - 1} height={h - 1} className="uml-frame" />
        <g transform={`translate(${offset} 0)`}>{content}</g>
        <path d={`M0.5 0.5H${tabWidth}V15L${tabWidth - 9} 25H0.5Z`} className="uml-tab" />
        <text x={10} y={13.5} dominantBaseline="central" xmlSpace="preserve">
          <tspan className="uml-strong">{PREFIX[kind]}</tspan>
          <tspan dx={7}>{title}</tspan>
        </text>
      </svg>
    </UmlViewer>
  );
}
