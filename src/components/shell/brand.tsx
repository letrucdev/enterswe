import { appName } from '@/lib/shared';
import { Logo } from './logo';

export function Brand() {
  return (
    <span className="flex items-center gap-2.5 text-lg font-semibold tracking-tight whitespace-nowrap max-[22rem]:gap-2 max-[22rem]:text-base">
      <Logo className="size-7 shrink-0" aria-hidden />
      {appName}
    </span>
  );
}
