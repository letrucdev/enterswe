import { appName } from '@/lib/shared';
import { Blocks } from 'lucide-react';

export function Brand() {
  return (
    <span className="flex items-center gap-2.5 text-lg font-semibold tracking-tight whitespace-nowrap max-[22rem]:gap-2 max-[22rem]:text-base">
      <Blocks className="size-5 shrink-0" aria-hidden />
      {appName}
    </span>
  );
}
