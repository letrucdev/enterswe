import { appName } from '@/lib/shared';
import { Blocks } from 'lucide-react';

export function Brand() {
  return (
    <span className="flex items-center gap-2.5 text-lg font-semibold tracking-tight whitespace-nowrap">
      <Blocks className="size-5 shrink-0" aria-hidden />
      {appName}
    </span>
  );
}
