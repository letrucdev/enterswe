import dagre from '@dagrejs/dagre';
import type { ReactNode } from 'react';
import { parseGraph, type GraphNode } from './parse-graph';
import { LINE_HEIGHT, textWidth, wrap } from './text';

const PAD = 28;
const HEAD = 30;

interface Point { x: number; y: number }
interface Box extends Point { width: number; height: number }

function isDivider(line: string) {
  return line === '---';
}

function measure(node: GraphNode): { width: number; height: number; lines: string[] } {
  const maxTitle = node.kind === 'usecase' ? 150 : node.kind === 'note' ? 210 : 190;
  const lines = wrap(node.title, maxTitle);
  const titleW = Math.max(0, ...lines.map((l) => textWidth(l)));
  const h = lines.length * LINE_HEIGHT;
  switch (node.kind) {
    case 'start':
    case 'end':
      return { width: 26, height: 26, lines };
    case 'actor':
      return { width: Math.max(56, titleW + 8), height: 62 + h, lines };
    case 'usecase':
      return { width: titleW * 1.28 + 36, height: h * 1.35 + 26, lines };
    case 'decision':
      return { width: titleW * 1.35 + 56, height: h * 1.7 + 34, lines };
    case 'class':
    case 'interface':
    case 'entity':
    case 'state': {
      const stereo = node.stereotype ? LINE_HEIGHT : 0;
      const rows = node.body.reduce((sum, l) => sum + (isDivider(l) ? 9 : LINE_HEIGHT), 0);
      const bodyW = Math.max(0, ...node.body.map((l) => rowWidth(node, l)));
      return {
        width: Math.max(110, titleW * 1.08 + 30, bodyW + 24, node.stereotype ? textWidth(node.stereotype) + 50 : 0),
        height: h + stereo + 14 + (node.body.length ? rows + 14 : 0),
        lines,
      };
    }
    default: {
      const stereo = node.stereotype ? LINE_HEIGHT : 0;
      const bodyW = Math.max(0, ...node.body.map((l) => textWidth(l)));
      const extra = node.kind === 'db' || node.kind === 'package' ? 16 : 0;
      const side = node.kind === 'component' || node.kind === 'artifact' ? 24 : 0;
      return {
        width: Math.max(84, titleW + 32 + side, bodyW + 28, node.stereotype ? textWidth(node.stereotype) + 50 + side : 0),
        height: h + stereo + 20 + extra + node.body.length * LINE_HEIGHT,
        lines,
      };
    }
  }
}

/** Entity rows read "PK id : uuid"; the key marker gets its own column. */
function entityRow(line: string) {
  const m = /^(PK,FK|PK|FK|UQ|--)\s+(\S+)\s*:\s*(.+)$/.exec(line);
  return m ? { key: m[1] === '--' ? '' : m[1], name: m[2], type: m[3] } : undefined;
}
function rowWidth(node: GraphNode, line: string) {
  const row = node.kind === 'entity' ? entityRow(line) : undefined;
  return row ? 46 + textWidth(row.name) + 22 + textWidth(row.type) : textWidth(line);
}

function clip(kind: GraphNode['kind'], box: Box, toward: Point): Point {
  const dx = toward.x - box.x;
  const dy = toward.y - box.y;
  if (!dx && !dy) return { x: box.x, y: box.y };
  const w = box.width / 2;
  const h = box.height / 2;
  let t: number;
  if (kind === 'usecase' || kind === 'start' || kind === 'end') t = 1 / Math.hypot(dx / w, dy / h);
  else if (kind === 'decision') t = 1 / (Math.abs(dx) / w + Math.abs(dy) / h);
  else t = Math.min(dx ? w / Math.abs(dx) : Infinity, dy ? h / Math.abs(dy) : Infinity);
  return { x: box.x + dx * t, y: box.y + dy * t };
}

/** Maps an edge operator to line style and end markers, following UML 2 and crow's foot notation. */
function edgeStyle(op: string) {
  if (/^(\|\||\|o|\}\||\}o)--(\|\||o\||\|\{|o\{)$/.test(op)) {
    const start: Record<string, string> = { '||': 'one', '|o': 'zero-one', '}|': 'many', '}o': 'zero-many' };
    const end: Record<string, string> = { '||': 'one', 'o|': 'zero-one', '|{': 'many', 'o{': 'zero-many' };
    return { dashed: false, start: start[op.slice(0, 2)], end: end[op.slice(4)] };
  }
  const known: Record<string, { dashed: boolean; start?: string; end?: string }> = {
    '--': { dashed: false },
    '->': { dashed: false, end: 'open' },
    '..>': { dashed: true, end: 'open' },
    '..': { dashed: true },
    '--|>': { dashed: false, end: 'triangle' },
    '..|>': { dashed: true, end: 'triangle' },
    '*--': { dashed: false, start: 'diamond-filled' },
    'o--': { dashed: false, start: 'diamond' },
  };
  const style = known[op];
  if (!style) throw new Error(`UML: unknown edge operator: ${op}`);
  return style;
}

function Lines({ lines, x, y, bold, anchor = 'middle', italic }: {
  lines: string[]; x: number; y: number; bold?: boolean; anchor?: 'middle' | 'start'; italic?: boolean;
}) {
  return lines.map((l, i) => (
    <text key={i} x={x} y={y + i * LINE_HEIGHT} textAnchor={anchor} dominantBaseline="central"
      className={bold ? 'uml-strong' : undefined} fontStyle={italic ? 'italic' : undefined}>
      {l}
    </text>
  ));
}

function Stick({ x, y }: Point) {
  return (
    <g className="uml-line">
      <circle cx={x} cy={y + 9} r={8} className="uml-shape" />
      <path d={`M${x} ${y + 17}V${y + 37}M${x - 15} ${y + 24}H${x + 15}M${x} ${y + 37}L${x - 12} ${y + 54}M${x} ${y + 37}L${x + 12} ${y + 54}`} />
    </g>
  );
}

function NodeShape({ node, box, lines }: { node: GraphNode; box: Box; lines: string[] }) {
  const l = box.x - box.width / 2;
  const t = box.y - box.height / 2;
  const r = l + box.width;
  const b = t + box.height;
  const centered = box.y - ((lines.length - 1) * LINE_HEIGHT) / 2;
  switch (node.kind) {
    case 'start':
      return <circle cx={box.x} cy={box.y} r={11} className="uml-solid" />;
    case 'end':
      return (
        <g>
          <circle cx={box.x} cy={box.y} r={12} className="uml-paper" />
          <circle cx={box.x} cy={box.y} r={7} className="uml-solid" />
        </g>
      );
    case 'actor':
      return (
        <g>
          <Stick x={box.x} y={t} />
          <Lines lines={lines} x={box.x} y={t + 68} />
        </g>
      );
    case 'usecase':
      return (
        <g>
          <ellipse cx={box.x} cy={box.y} rx={box.width / 2} ry={box.height / 2} className="uml-shape" />
          <Lines lines={lines} x={box.x} y={centered} />
        </g>
      );
    case 'decision':
      return (
        <g>
          <path d={`M${box.x} ${t}L${r} ${box.y}L${box.x} ${b}L${l} ${box.y}Z`} className="uml-shape" />
          <Lines lines={lines} x={box.x} y={centered} />
        </g>
      );
    case 'note':
      return (
        <g>
          <path d={`M${l} ${t}H${r - 12}L${r} ${t + 12}V${b}H${l}Z M${r - 12} ${t}V${t + 12}H${r}`} className="uml-note" />
          <Lines lines={lines} x={l + 12} y={centered} anchor="start" />
        </g>
      );
    case 'class':
    case 'interface':
    case 'entity':
    case 'state': {
      const stereo = node.kind === 'interface' && !node.stereotype ? undefined : node.stereotype;
      const headH = lines.length * LINE_HEIGHT + (stereo ? LINE_HEIGHT : 0) + 14;
      const heights = node.body.map((line) => (isDivider(line) ? 9 : LINE_HEIGHT));
      const rowTop = (i: number) => t + headH + 7 + heights.slice(0, i).reduce((sum, h) => sum + h, 0);
      return (
        <g>
          <rect x={l} y={t} width={box.width} height={box.height} rx={node.kind === 'state' ? 12 : 0} className="uml-shape" />
          {node.kind === 'entity' && <rect x={l} y={t} width={box.width} height={headH} className="uml-head" />}
          {stereo && <Lines lines={[`«${stereo}»`]} x={box.x} y={t + 15} />}
          <Lines lines={lines} x={box.x} y={t + 16 + (stereo ? LINE_HEIGHT : 0)} bold italic={node.kind === 'interface'} />
          {node.body.length > 0 && <path d={`M${l} ${t + headH}H${r}`} className="uml-line" />}
          {node.body.map((line, i) => {
            if (isDivider(line)) return <path key={i} d={`M${l} ${rowTop(i) + 4.5}H${r}`} className="uml-line" />;
            const at = rowTop(i) + LINE_HEIGHT / 2;
            const row = node.kind === 'entity' ? entityRow(line) : undefined;
            if (!row) return <Lines key={i} lines={[line]} x={l + 12} y={at} anchor="start" />;
            return (
              <g key={i}>
                <text x={l + 10} y={at} dominantBaseline="central" className="uml-key">{row.key}</text>
                <text x={l + 50} y={at} dominantBaseline="central">{row.name}</text>
                <text x={r - 12} y={at} dominantBaseline="central" textAnchor="end" className="uml-muted">{row.type}</text>
              </g>
            );
          })}
        </g>
      );
    }
    default: {
      const top = t + (node.kind === 'db' || node.kind === 'package' ? 16 : 0);
      let shape: ReactNode;
      if (node.kind === 'db') {
        const ry = 8;
        shape = (
          <path className="uml-shape"
            d={`M${l} ${t + ry}A${box.width / 2} ${ry} 0 0 1 ${r} ${t + ry}V${b - ry}A${box.width / 2} ${ry} 0 0 1 ${l} ${b - ry}Z M${l} ${t + ry}A${box.width / 2} ${ry} 0 0 0 ${r} ${t + ry}`} />
        );
      } else if (node.kind === 'package') {
        shape = <path d={`M${l} ${t}H${l + box.width * 0.45}V${top}H${r}V${b}H${l}Z M${l} ${top}H${l + box.width * 0.45}`} className="uml-shape" />;
      } else {
        shape = (
          <>
            <rect x={l} y={t} width={box.width} height={box.height} rx={node.kind === 'action' ? 12 : 0} className="uml-shape" />
            {node.kind === 'component' && (
              <path d={`M${r - 22} ${t + 7}H${r - 8}V${t + 21}H${r - 22}ZM${r - 26} ${t + 10}h8v3h-8zM${r - 26} ${t + 15}h8v3h-8z`} className="uml-shape" />
            )}
            {node.kind === 'artifact' && <path d={`M${r - 20} ${t + 7}h7l4 4v10h-11zM${r - 13} ${t + 7}v4h4`} className="uml-shape" />}
          </>
        );
      }
      const shift = node.kind === 'component' || node.kind === 'artifact' ? -9 : 0;
      const first = top + 10 + LINE_HEIGHT / 2 + (node.stereotype ? LINE_HEIGHT : 0);
      return (
        <g>
          {shape}
          {node.stereotype && <Lines lines={[`«${node.stereotype}»`]} x={box.x + shift} y={first - LINE_HEIGHT} />}
          <Lines lines={lines} x={box.x + shift} y={first} bold={node.body.length > 0 || node.kind === 'package'} />
          {node.body.map((line, i) => (
            <Lines key={i} lines={[line]} x={box.x} y={first + (lines.length + i) * LINE_HEIGHT} />
          ))}
        </g>
      );
    }
  }
}

function HaloText({ x, y, children, anchor = 'middle' }: Point & { children: string; anchor?: 'middle' | 'start' | 'end' }) {
  return (
    <text x={x} y={y} textAnchor={anchor} dominantBaseline="central" className="uml-halo">
      {children}
    </text>
  );
}

function endLabel(at: Point, next: Point, side: 1 | -1): Point {
  const d = Math.hypot(next.x - at.x, next.y - at.y) || 1;
  const ux = (next.x - at.x) / d;
  const uy = (next.y - at.y) / d;
  return { x: at.x + ux * 20 - uy * 13 * side, y: at.y + uy * 20 + ux * 13 * side };
}

export function layoutGraph(code: string, uid: string, keepOrder = false) {
  const graph = parseGraph(code);
  const g = new dagre.graphlib.Graph({ compound: true, multigraph: true });
  g.setGraph({ rankdir: graph.dir, nodesep: 38, ranksep: 54, edgesep: 22, marginx: 0, marginy: 0 });
  g.setDefaultEdgeLabel(() => ({}));
  const measured = new Map(graph.nodes.map((n) => [n.id, measure(n)]));
  for (const group of graph.groups) g.setNode(group.id, {});
  for (const n of graph.nodes) {
    const m = measured.get(n.id)!;
    g.setNode(n.id, { width: m.width, height: m.height });
    if (n.group) g.setParent(n.id, n.group);
  }
  for (const group of graph.groups) if (group.parent) g.setParent(group.id, group.parent);
  graph.edges.forEach((e, i) => {
    const label = e.label ? wrap(e.label, 170) : [];
    g.setEdge(e.from, e.to, {
      width: Math.max(0, ...label.map((l) => textWidth(l))) + (label.length ? 10 : 0),
      height: label.length * LINE_HEIGHT,
      labelpos: 'c',
    }, String(i));
  });
  dagre.layout(g, { disableOptimalOrderHeuristic: keepOrder });

  const boxes = new Map(graph.nodes.map((n) => [n.id, g.node(n.id) as Box]));
  const depth = (id: string): number => {
    const parent = graph.groups.find((x) => x.id === id)?.parent;
    return parent ? 1 + depth(parent) : 0;
  };
  const groupRect = (id: string): { l: number; t: number; r: number; b: number } => {
    const parts = [
      ...graph.nodes.filter((n) => n.group === id).map((n) => {
        const b = boxes.get(n.id)!;
        return { l: b.x - b.width / 2, t: b.y - b.height / 2, r: b.x + b.width / 2, b: b.y + b.height / 2 };
      }),
      ...graph.groups.filter((x) => x.parent === id).map((x) => groupRect(x.id)),
    ];
    return {
      l: Math.min(...parts.map((p) => p.l)) - 16,
      t: Math.min(...parts.map((p) => p.t)) - 38,
      r: Math.max(...parts.map((p) => p.r)) + 16,
      b: Math.max(...parts.map((p) => p.b)) + 16,
    };
  };
  const rects = graph.groups.map((group) => ({ group, ...groupRect(group.id) })).sort((a, b) => depth(a.group.id) - depth(b.group.id));

  const edges = graph.edges.map((e, i) => {
    const data = g.edge(e.from, e.to, String(i)) as { points: Point[]; x: number; y: number };
    const kindOf = (id: string) => graph.nodes.find((n) => n.id === id)!.kind;
    const inner = data.points.slice(1, -1);
    const a = clip(kindOf(e.from), boxes.get(e.from)!, inner[0]);
    const b = clip(kindOf(e.to), boxes.get(e.to)!, inner[inner.length - 1]);
    return { ...e, points: [a, ...inner, b], at: { x: data.x, y: data.y }, style: edgeStyle(e.op) };
  });

  const xs = [...boxes.values()].flatMap((b) => [b.x - b.width / 2, b.x + b.width / 2])
    .concat(rects.flatMap((r) => [r.l, r.r]), edges.flatMap((e) => e.points.map((p) => p.x)),
      edges.flatMap((e) => (e.label ? wrap(e.label, 170).flatMap((l) => [e.at.x - textWidth(l) / 2, e.at.x + textWidth(l) / 2]) : [])));
  const ys = [...boxes.values()].flatMap((b) => [b.y - b.height / 2, b.y + b.height / 2]).concat(rects.flatMap((r) => [r.t, r.b]), edges.flatMap((e) => e.points.map((p) => p.y)));
  const minX = Math.min(...xs) - PAD;
  const minY = Math.min(...ys) - PAD - HEAD;
  const width = Math.max(...xs) + PAD - minX;
  const height = Math.max(...ys) + PAD - minY;

  const content = (
    <g transform={`translate(${-minX} ${-minY})`}>
      {rects.map(({ group, l, t, r, b }) => group.kind === 'system' ? (
        <g key={group.id}>
          <rect x={l} y={t} width={r - l} height={b - t} className="uml-group" />
          <text x={(l + r) / 2} y={t + 18} textAnchor="middle" dominantBaseline="central" className="uml-strong">{group.title}</text>
        </g>
      ) : (
        <g key={group.id}>
          <path d={`M${l} ${t}H${l + textWidth(group.title) * 1.1 + 24}V${t + 24}H${r}V${b}H${l}Z M${l} ${t + 24}H${l + textWidth(group.title) * 1.1 + 24}`} className="uml-group" />
          <text x={l + 12} y={t + 13} dominantBaseline="central" className="uml-strong">{group.title}</text>
        </g>
      ))}
      {edges.map((e, i) => (
        <path key={i} d={`M${e.points.map((p) => `${p.x} ${p.y}`).join('L')}`} className="uml-line"
          strokeDasharray={e.style.dashed ? '6 4' : undefined}
          markerStart={e.style.start && `url(#${uid}-${e.style.start})`} markerEnd={e.style.end && `url(#${uid}-${e.style.end})`} />
      ))}
      {graph.nodes.map((n) => (
        <NodeShape key={n.id} node={n} box={boxes.get(n.id)!} lines={measured.get(n.id)!.lines} />
      ))}
      {edges.map((e, i) => {
        const lines = e.label ? wrap(e.label, 170) : [];
        const last = e.points.length - 1;
        const from = endLabel(e.points[0], e.points[1], 1);
        const to = endLabel(e.points[last], e.points[last - 1], -1);
        return (
          <g key={i}>
            {lines.map((l, j) => (
              <HaloText key={j} x={e.at.x} y={e.at.y + (j - (lines.length - 1) / 2) * LINE_HEIGHT}>{l}</HaloText>
            ))}
            {e.fromLabel && <HaloText {...from}>{e.fromLabel}</HaloText>}
            {e.toLabel && <HaloText {...to}>{e.toLabel}</HaloText>}
          </g>
        );
      })}
    </g>
  );
  return { width, height, content };
}
