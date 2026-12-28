import type { LucideIcon, LucideIconData } from 'lucide-react';
import { createElement, type ReactElement } from 'react';

interface OgIconProps {
  icon: LucideIcon;
  size: number;
  color: string;
  strokeWidth: number;
}

/** Lucide icons are client components, which `next/og` cannot render. Their server part still holds the shapes. */
function getShapes(icon: LucideIcon) {
  const { render } = icon as unknown as { render: (props: object, ref: null) => ReactElement<{ icon: LucideIconData }> };
  return render({}, null).props.icon.node;
}

export function OgIcon({ icon, size, color, strokeWidth }: OgIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      {getShapes(icon).map(([tag, attributes], index) => createElement(tag, { ...attributes, key: index }))}
    </svg>
  );
}
