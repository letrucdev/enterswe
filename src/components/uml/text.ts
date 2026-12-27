export const FONT_SIZE = 13;
export const LINE_HEIGHT = 18;

const NARROW = new Set([..."iljtfrI.,:;'|!()[]{}/ -"]);
const WIDE = new Set([..."mwMW@%—"]);

/** Estimates rendered width, because the diagrams are laid out on the server without a DOM. */
export function textWidth(text: string, size = FONT_SIZE): number {
  let units = 0;
  for (const ch of text.normalize('NFC')) {
    if (NARROW.has(ch)) units += 0.36;
    else if (WIDE.has(ch)) units += 0.9;
    else if (ch !== ch.toLowerCase()) units += 0.7;
    else units += 0.585;
  }
  return units * size;
}

export function wrap(text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const part of text.split('\\n')) {
    let line = '';
    for (const word of part.split(' ')) {
      const next = line ? `${line} ${word}` : word;
      if (line && textWidth(next) > maxWidth) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line);
  }
  return lines;
}
