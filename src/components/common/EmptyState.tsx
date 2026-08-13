import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export function EmptyState({ icon: Icon, title, body, action }: { icon: LucideIcon; title: string; body?: string; action?: ReactNode }) {
  return <div className="empty-state"><span className="empty-state__icon"><Icon size={23} strokeWidth={1.8} aria-hidden="true" /></span><h2>{title}</h2>{body && <p>{body}</p>}{action}</div>;
}
