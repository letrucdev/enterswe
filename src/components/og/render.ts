import { OG_SIZE } from '@/lib/metadata';
import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { ReactElement } from 'react';

type Weight = 400 | 600;

/** `next/og` picks one file per family and weight, so the Vietnamese letters need a family of their own. */
export const SANS = 'Inter, Inter Vietnamese';
export const MONO = 'JetBrains Mono, JetBrains Mono Vietnamese';

/** Static WOFF files: `next/og` reads neither WOFF2 nor variable fonts. */
const loadFont = async (id: string, name: string, weight: Weight, subset: 'latin' | 'vietnamese') => ({
  name: subset === 'latin' ? name : `${name} Vietnamese`,
  weight,
  data: await readFile(join(process.cwd(), `node_modules/@fontsource/${id}/files/${id}-${subset}-${weight}-normal.woff`)),
});

const loadFamily = (id: string, name: string, weight: Weight) =>
  Promise.all([loadFont(id, name, weight, 'latin'), loadFont(id, name, weight, 'vietnamese')]);

const fonts = Promise.all([
  loadFamily('inter', 'Inter', 400),
  loadFamily('inter', 'Inter', 600),
  loadFamily('jetbrains-mono', 'JetBrains Mono', 400),
]);

export async function renderOgImage(image: ReactElement) {
  return new ImageResponse(image, { ...OG_SIZE, fonts: (await fonts).flat() });
}
