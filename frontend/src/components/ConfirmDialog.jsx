import { Button, Modal } from './ui';

export default function ConfirmDialog({
  open,
  title,
  message,
  cancelLabel,
  confirmLabel,
  loadingLabel,
  loading,
  onCancel,
  onConfirm,
}) {
  return (
    <Modal open={open} onClose={loading ? undefined : onCancel} title={title} maxWidth="max-w-sm">
      <p className="text-sm leading-relaxed text-muted">{message}</p>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <Button variant="secondary" onClick={onCancel} disabled={loading}>
          {cancelLabel}
        </Button>
        <Button variant="danger" onClick={onConfirm} loading={loading}>
          {loading ? loadingLabel : confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
