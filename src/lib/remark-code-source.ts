import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { replaceSource } from 'fumadocs-core/mdx-plugins/stringifier';
import type { Code, Nodes, Root } from 'mdast';
import type { Transformer } from 'unified';
import { samplesDir } from './code-source';

const includePattern = new RegExp(`<include[^>]*>\\s*(${samplesDir}[^<#\\s]+)(?:#([^<\\s]+))?\\s*</include>`);

/** Titles the code that `<include>` took from a sample project with its path and lines. */
export function remarkCodeSource(): Transformer<Root> {
  return (tree, file) => {
    const source = String(file.value);
    for (const code of findCode(tree)) {
      if (code.meta?.includes('title=')) continue;
      // Fumadocs replaces the tag with a code node, and only keeps where the tag was.
      const tag = source.slice(code.position?.start.offset, code.position?.end.offset);
      const [, path, region] = includePattern.exec(tag) ?? [];
      if (!path) continue;
      const lines = region ? getRegionLines(resolve(file.cwd, path), region) : '';
      code.meta = [code.meta, `title="${path}${lines}"`].filter(Boolean).join(' ');
      replaceSource(file, code, toMarkdown(code));
    }
  };
}

/** The copy of the page for AI tools shows the path too. */
function toMarkdown({ lang, meta, value }: Code) {
  let fence = '```';
  while (value.includes(fence)) fence += '`';
  return `${fence}${lang} ${meta}\n${value}\n${fence}`;
}

function findCode(node: Nodes): Code[] {
  if (node.type === 'code') return [node];
  return 'children' in node ? node.children.flatMap(findCode) : [];
}

function getRegionLines(path: string, region: string) {
  const lines = readFileSync(path, 'utf8').split(/\r?\n/);
  const start = lines.findIndex((line) => isMarker(line, 'region', region));
  const end = lines.findIndex((line) => isMarker(line, 'endregion', region));
  // The markers are the lines around the code, and GitHub counts from 1.
  return start === -1 || end === -1 ? '' : `#L${start + 2}-L${end}`;
}

function isMarker(line: string, keyword: string, region: string) {
  const words = line.trim().split(/\s+/);
  return words.includes(region) && words.some((word) => word.replace(/^\W*/, '') === keyword);
}
