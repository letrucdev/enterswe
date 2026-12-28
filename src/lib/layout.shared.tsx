import { Brand } from '@/components/shell/brand';
import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';

export function baseOptions(): BaseLayoutProps {
  return { nav: { title: <Brand /> } };
}
