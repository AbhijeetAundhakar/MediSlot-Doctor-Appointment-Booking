import { Button, Modal } from 'react-bootstrap';

export default function ConfirmModal({
  show, title, message, confirmLabel = 'Confirm', confirmVariant = 'danger', cancelLabel = 'Cancel', onConfirm, onCancel, busy,
}) {
  return (
    <Modal show={show} onHide={onCancel} centered contentClassName="confirm-modal">
      <Modal.Header closeButton>
        <Modal.Title>{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>{message}</Modal.Body>
      <Modal.Footer>
        <Button variant="quiet" onClick={onCancel} disabled={busy}>{cancelLabel}</Button>
        <Button variant={confirmVariant} onClick={onConfirm} disabled={busy}>{confirmLabel}</Button>
      </Modal.Footer>
    </Modal>
  );
}
