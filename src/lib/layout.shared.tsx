import { Brand } from '@/components/shell/brand';
import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';

export function baseOptions(homeUrl: string): BaseLayoutProps {
  return { nav: { title: <Brand />, url: homeUrl } };
}
