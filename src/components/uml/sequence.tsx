import type { ReactNode } from 'react';
import { LINE_HEIGHT, textWidth, wrap } from './text';

const PARTICIPANT = /^(actor|boundary|control|entity|participant|db)\s+(\w+)(?:\s+"([^"]*)")?$/;
const MESSAGE = /^(\w+)\s+(->|-->|->>)\s+(\w+)\s*:\s*(.+)$/;
const NOTE = /^note\s+(\w+)(?:,(\w+))?\s*:\s*(.+)$/;
const FRAGMENT = /^(alt|opt|loop|critical|par)\s+(.+)$/;

interface Participant { kind: string; id: string; title: string }
type Step =
  | { type: 'message'; from: number; to: number; op: string; text: string }
  | { type: 'note'; from: number; to: number; text: string }
  | { type: 'open'; op: string; text: string }
  | { type: 'else'; text: string }
  | { type: 'end' };

const TOP = 44;
const HEAD_H = 74;
const ROW = 40;

function parse(code: string) {
  const people: Participant[] = [];
  const steps: Step[] = [];
  const index = (id: string) => {
    const i = people.findIndex((p) => p.id === id);
    if (i < 0) throw new Error(`UML: unknown participant: ${id}`);
    return i;
  };
  let depth = 0;
  for (const raw of code.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    let m: RegExpExecArray | null;
    if ((m = PARTICIPANT.exec(line))) people.push({ kind: m[1], id: m[2], title: m[3] ?? m[2] });
    else if ((m = MESSAGE.exec(line))) steps.push({ type: 'message', from: index(m[1]), op: m[2], to: index(m[3]), text: m[4] });
    else if ((m = NOTE.exec(line))) steps.push({ type: 'note', from: index(m[1]), to: index(m[2] ?? m[1]), text: m[3] });
    else if ((m = FRAGMENT.exec(line))) { depth++; steps.push({ type: 'open', op: m[1], text: m[2] }); }
    else if (line.startsWith('else')) steps.push({ type: 'else', text: line.slice(4).trim() });
    else if (line === 'end') { depth--; steps.push({ type: 'end' }); }
    else throw new Error(`UML: cannot read line: ${line}`);
  }
  if (depth !== 0) throw new Error('UML: a fragment is not closed with "end"');
  return { people, steps };
}

function Head({ p, x }: { p: Participant; x: number }) {
  const y = TOP;
  const label = (
    <text x={x} y={y + 60} textAnchor="middle" dominantBaseline="central" className="uml-strong">{p.title}</text>
  );
  if (p.kind === 'actor')
    return (
      <g>
        <g className="uml-line">
          <circle cx={x} cy={y + 7} r={7} className="uml-shape" />
          <path d={`M${x} ${y + 14}V${y + 32}M${x - 13} ${y + 20}H${x + 13}M${x} ${y + 32}L${x - 10} ${y + 47}M${x} ${y + 32}L${x + 10} ${y + 47}`} />
        </g>
        {label}
      </g>
    );
  if (p.kind === 'boundary' || p.kind === 'control' || p.kind === 'entity') {
    const extra = {
      boundary: `M${x - 31} ${y + 12}V${y + 40}M${x - 31} ${y + 26}H${x - 15}`,
      control: `M${x + 5} ${y + 6}L${x - 3} ${y + 11}L${x + 5} ${y + 16}`,
      entity: `M${x - 16} ${y + 42}H${x + 16}`,
    }[p.kind];
    return (
      <g>
        <circle cx={x} cy={y + 26} r={15} className="uml-shape" />
        <path d={extra} className="uml-line" />
        {label}
      </g>
    );
  }
  const w = textWidth(p.title) * 1.08 + 26;
  return (
    <g>
      {p.kind === 'db' ? (
        <path className="uml-shape" d={`M${x - w / 2} ${y + 34}A${w / 2} 7 0 0 1 ${x + w / 2} ${y + 34}V${y + 68}A${w / 2} 7 0 0 1 ${x - w / 2} ${y + 68}ZM${x - w / 2} ${y + 34}A${w / 2} 7 0 0 0 ${x + w / 2} ${y + 34}`} />
      ) : (
        <rect x={x - w / 2} y={y + 42} width={w} height={32} className="uml-shape" />
      )}
      <text x={x} y={y + 59} textAnchor="middle" dominantBaseline="central" className="uml-strong">{p.title}</text>
    </g>
  );
}

export function layoutSequence(code: string, uid: string) {
  const { people, steps } = parse(code);
  const half = people.map((p) => (textWidth(p.title) * 1.08 + 30) / 2);
  const gaps = people.slice(1).map((_, i) => half[i] + half[i + 1] + 14);
  for (const s of steps) {
    if (s.type !== 'message') continue;
    const need = Math.max(...wrap(s.text, 230).map((l) => textWidth(l))) + 58;
    const [a, b] = [Math.min(s.from, s.to), Math.max(s.from, s.to)];
    if (a === b) {
      if (a < gaps.length) gaps[a] = Math.max(gaps[a], need + 20);
      continue;
    }
    const have = gaps.slice(a, b).reduce((x, y) => x + y, 0);
    if (have < need) gaps[b - 1] += need - have;
  }
  const xs = [half[0] + 44];
  for (const gap of gaps) xs.push(xs[xs.length - 1] + gap);
  const lastSelf = steps.some((s) => s.type === 'message' && s.from === s.to && s.from === people.length - 1);
  const selfNeed = lastSelf
    ? Math.max(...steps.map((s) => (s.type === 'message' && s.from === s.to && s.from === people.length - 1 ? Math.max(...wrap(s.text, 230).map((l) => textWidth(l))) + 56 : 0)))
    : 0;
  const width = xs[xs.length - 1] + Math.max(half[half.length - 1] + 44, selfNeed + 24);

  let y = TOP + HEAD_H + 22;
  let number = 0;
  const active: number[][] = people.map(() => []);
  const bars: { i: number; from: number; to: number; level: number }[] = [];
  const front: ReactNode[] = [];
  const frames: ReactNode[] = [];
  const stack: { top: number; op: string; text: string; elses: { y: number; text: string }[]; depth: number; open: number[] }[] = [];

  steps.forEach((s, key) => {
    if (s.type === 'message') {
      const lines = wrap(`${++number}: ${s.text}`, 250);
      const isReturn = s.op === '-->';
      y += (lines.length - 1) * LINE_HEIGHT;
      const at = y + ROW / 2;
      if (s.from === s.to) {
        const x = xs[s.from] + 6;
        front.push(
          <g key={key}>
            <path d={`M${x} ${at}H${x + 28}V${at + 20}H${x + 6}`} className="uml-line" markerEnd={`url(#${uid}-solid)`} />
            {lines.map((l, i) => (
              <text key={i} x={x + 36} y={at + 10 + (i - (lines.length - 1) / 2) * LINE_HEIGHT} dominantBaseline="central" className="uml-halo">{l}</text>
            ))}
          </g>,
        );
        y += ROW + 14;
        return;
      }
      const right = s.to > s.from;
      if (isReturn && active[s.from].length) {
        const start = active[s.from].pop()!;
        bars.push({ i: s.from, from: start, to: at, level: active[s.from].length });
      }
      const x1 = xs[s.from] + (right ? 5 : -5);
      const x2 = xs[s.to] + (right ? -5 : 5);
      if (!isReturn && s.op === '->') active[s.to].push(at);
      front.push(
        <g key={key}>
          <path d={`M${x1} ${at}H${x2}`} className="uml-line" strokeDasharray={isReturn ? '6 4' : undefined}
            markerEnd={`url(#${uid}-${s.op === '->' ? 'solid' : 'open'})`} />
          {lines.map((l, i) => (
            <text key={i} x={(x1 + x2) / 2} y={at - 10 - (lines.length - 1 - i) * LINE_HEIGHT} textAnchor="middle" dominantBaseline="central" className="uml-halo">{l}</text>
          ))}
        </g>,
      );
      y += ROW;
    } else if (s.type === 'note') {
      const lines = wrap(s.text, Math.max(220, xs[s.to] - xs[s.from] + 60));
      const w = Math.max(...lines.map((l) => textWidth(l))) + 28;
      const h = lines.length * LINE_HEIGHT + 14;
      const cx = Math.min(Math.max((xs[s.from] + xs[s.to]) / 2, w / 2 + 12), width - w / 2 - 12);
      const [l, t] = [cx - w / 2, y + 6];
      front.push(
        <g key={key}>
          <path d={`M${l} ${t}h${w - 10}l10 10v${h - 10}h${-w}zM${l + w - 10} ${t}v10h10`} className="uml-note" />
          {lines.map((line, i) => (
            <text key={i} x={l + 12} y={t + 16 + i * LINE_HEIGHT} dominantBaseline="central">{line}</text>
          ))}
        </g>,
      );
      y += h + 14;
    } else if (s.type === 'open') {
      stack.push({ top: y + 6, op: s.op, text: s.text, elses: [], depth: stack.length, open: active.map((bars) => bars.length) });
      y += 40;
    } else if (s.type === 'else') {
      const f = stack[stack.length - 1];
      f.elses.push({ y: y + 8, text: s.text });
      // Every branch starts with the bars that were open before the fragment.
      active.forEach((open, i) => {
        while (open.length > f.open[i]) bars.push({ i, from: open.pop()!, to: y, level: open.length });
        while (open.length < f.open[i]) open.push(y + 8);
      });
      y += 40;
    } else {
      const f = stack.pop()!;
      const inset = 14 + f.depth * 10;
      const bottom = y + 8;
      const tag = textWidth(f.op) + 24;
      frames.push(
        <g key={key}>
          <rect x={inset} y={f.top} width={width - inset * 2} height={bottom - f.top} className="uml-fragment" />
          <path d={`M${inset} ${f.top}h${tag}v12l-8 8h${8 - tag}z`} className="uml-paper" />
          <text x={inset + 8} y={f.top + 10} dominantBaseline="central" className="uml-strong">{f.op}</text>
          <text x={inset + tag + 10} y={f.top + 12} dominantBaseline="central" className="uml-halo">[{f.text}]</text>
          {f.elses.map((e) => (
            <g key={e.y}>
              <path d={`M${inset} ${e.y}H${width - inset}`} className="uml-line" strokeDasharray="6 4" />
              <text x={inset + 10} y={e.y + 14} dominantBaseline="central" className="uml-halo">[{e.text || 'else'}]</text>
            </g>
          ))}
        </g>,
      );
      y += 18;
    }
  });
  const bottom = y + 14;
  active.forEach((open, i) => open.forEach((start, level) => bars.push({ i, from: start, to: y, level })));

  const content = (
    <g>
      {xs.map((x, i) => <path key={i} d={`M${x} ${TOP + HEAD_H}V${bottom}`} className="uml-line" strokeDasharray="4 4" />)}
      {[...bars].sort((a, b) => a.level - b.level).map((b, i) => (
        <rect key={i} x={xs[b.i] - 5 + b.level * 4} y={b.from} width={10} height={Math.max(8, b.to - b.from)} className="uml-shape" />
      ))}
      {frames.reverse()}
      {front}
      {people.map((p, i) => <Head key={p.id} p={p} x={xs[i]} />)}
    </g>
  );
  return { width, height: bottom + 20, content };
}
