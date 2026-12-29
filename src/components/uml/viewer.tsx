'use client';
import { format, useSite } from '@/components/site-context';
import { Maximize2, X } from 'lucide-react';
import { useRef, useState, type ReactNode } from 'react';

export function UmlViewer({ children, caption, title, width }: { children: ReactNode; caption: string; title: string; width: number }) {
  const { t } = useSite();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <figure className="not-prose my-6">
      <div className="uml-canvas relative border">
        <button
          type="button"
          aria-label={format(t.enlargeDiagram, { title })}
          onClick={() => {
            setOpen(true);
            dialog.current?.showModal();
          }}
          className="absolute end-2 top-2 z-1 grid size-8 place-items-center border bg-fd-background text-fd-muted-foreground transition-colors hover:text-fd-foreground"
        >
          <Maximize2 className="size-3.5" />
        </button>
        <div className="uml-scroll overflow-x-auto p-3 pt-12" tabIndex={0} role="group" aria-label={format(t.diagram, { title })}>
          <div className="mx-auto" style={{ width: '100%', maxWidth: width, minWidth: Math.min(width, Math.max(560, width * 0.72)) }}>{children}</div>
        </div>
      </div>
      <figcaption className="mt-2 text-sm text-fd-muted-foreground">{caption}</figcaption>
      <dialog ref={dialog} onClose={() => setOpen(false)} aria-label={title} className="uml-dialog">
        <div className="flex h-12 items-center justify-between border-b px-4">
          <p className="text-sm font-medium">{title}</p>
          <button type="button" aria-label={t.close} onClick={() => dialog.current?.close()} className="grid size-9 place-items-center text-fd-muted-foreground hover:text-fd-foreground">
            <X className="size-4" />
          </button>
        </div>
        <div className="uml-canvas h-[calc(100%-3rem)] overflow-auto p-6">
          {open && <div className="mx-auto" style={{ width: Math.round(width * 1.25) }}>{children}</div>}
        </div>
      </dialog>
    </figure>
  );
}
