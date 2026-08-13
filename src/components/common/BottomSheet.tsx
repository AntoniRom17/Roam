import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

export function BottomSheet({ open, title, description, onClose, children }: { open: boolean; title: string; description?: string; onClose: () => void; children: ReactNode }) {
  const titleId = useId();
  const descriptionId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const panel = panelRef.current;
    const preferred = panel?.querySelector<HTMLElement>('input:not([type="hidden"]), select, textarea');
    (preferred ?? panel?.querySelector<HTMLElement>('button'))?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'Tab' && panel) {
        const focusable = [...panel.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]')];
        const first = focusable[0]; const last = focusable.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.classList.add('sheet-open');
    return () => { document.removeEventListener('keydown', onKeyDown); document.body.classList.remove('sheet-open'); previous?.focus(); };
  }, [open, onClose]);

  if (!open) return null;
  return <div className="sheet-layer"><button className="sheet-scrim" onClick={onClose} aria-label="Close" /><div ref={panelRef} className="sheet" role="dialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={description ? descriptionId : undefined}>
    <div className="sheet__grabber" aria-hidden="true" />
    <header className="sheet__header"><div><h2 id={titleId}>{title}</h2>{description && <p id={descriptionId}>{description}</p>}</div><button className="icon-button" onClick={onClose} aria-label="Close sheet"><X size={21} /></button></header>
    <div className="sheet__body">{children}</div>
  </div></div>;
}
