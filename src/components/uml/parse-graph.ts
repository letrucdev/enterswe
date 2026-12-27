export const NODE_KINDS = [
  'actor', 'usecase', 'class', 'interface', 'entity', 'component', 'package', 'action', 'decision',
  'start', 'end', 'state', 'note', 'box', 'db', 'artifact',
] as const;
export type NodeKind = (typeof NODE_KINDS)[number];

export interface GraphNode {
  id: string;
  kind: NodeKind;
  title: string;
  stereotype?: string;
  group?: string;
  body: string[];
}
export interface GraphGroup {
  id: string;
  title: string;
  kind: 'system' | 'package';
  parent?: string;
}
export interface GraphEdge {
  from: string;
  to: string;
  op: string;
  label?: string;
  fromLabel?: string;
  toLabel?: string;
}
export interface Graph {
  dir: 'TB' | 'LR';
  nodes: GraphNode[];
  groups: GraphGroup[];
  edges: GraphEdge[];
}

const NODE = new RegExp(`^(${NODE_KINDS.join('|')})\\s+(\\w+)(?:\\s+"([^"]*)")?(?:\\s+<<([^>]+)>>)?(?:\\s+@(\\w+))?$`);
const GROUP = /^(system|group)\s+(\w+)\s+"([^"]*)"(?:\s+@(\w+))?$/;
const EDGE = /^(\w+)(?:\s+"([^"]*)")?\s+([-.<>|*o}{]{2,})\s+(?:"([^"]*)"\s+)?(\w+)(?:\s*:\s*(.*))?$/;

/** Throws on an unknown line so that a typo in a lesson fails the build instead of vanishing. */
export function parseGraph(code: string): Graph {
  const graph: Graph = { dir: 'TB', nodes: [], groups: [], edges: [] };
  let current: GraphNode | undefined;
  for (const raw of code.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('| ') || line === '|') {
      if (!current) throw new Error(`UML: body line without a node: ${line}`);
      current.body.push(line.slice(2));
      continue;
    }
    if (line === 'dir LR' || line === 'dir TB') {
      graph.dir = line.slice(4) as Graph['dir'];
      continue;
    }
    const group = GROUP.exec(line);
    if (group) {
      graph.groups.push({ kind: group[1] === 'system' ? 'system' : 'package', id: group[2], title: group[3], parent: group[4] });
      continue;
    }
    const node = NODE.exec(line);
    if (node) {
      current = { kind: node[1] as NodeKind, id: node[2], title: node[3] ?? '', stereotype: node[4], group: node[5], body: [] };
      graph.nodes.push(current);
      continue;
    }
    const edge = EDGE.exec(line);
    if (!edge) throw new Error(`UML: cannot read line: ${line}`);
    graph.edges.push({ from: edge[1], fromLabel: edge[2], op: edge[3], toLabel: edge[4], to: edge[5], label: edge[6] });
  }
  const ids = new Set(graph.nodes.map((n) => n.id));
  for (const e of graph.edges)
    for (const id of [e.from, e.to]) if (!ids.has(id)) throw new Error(`UML: edge uses unknown node: ${id}`);
  return graph;
}
