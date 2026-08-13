import { BottomSheet } from './BottomSheet';
import { Button } from './Button';

export function ConfirmSheet({ open, title, body, confirmLabel, danger = false, onConfirm, onClose }: { open: boolean; title: string; body: string; confirmLabel: string; danger?: boolean; onConfirm: () => void | Promise<void>; onClose: () => void }) {
  return <BottomSheet open={open} title={title} description={body} onClose={onClose}><div className="sheet-actions"><Button variant={danger ? 'danger' : 'primary'} onClick={() => void onConfirm()}>{confirmLabel}</Button><Button variant="secondary" onClick={onClose}>Cancel</Button></div></BottomSheet>;
}
