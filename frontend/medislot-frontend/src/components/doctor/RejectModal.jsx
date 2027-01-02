import { useState } from 'react';
import { Button, Modal } from 'react-bootstrap';
import FormField from '../common/FormField';
import SubmitButton from '../common/SubmitButton';

const MAX_REMARK_LENGTH = 255;

export default function RejectModal({ appointment, busy, onReject, onCancel }) {
  const [remark, setRemark] = useState('');
  const [error, setError] = useState('');

  const onChange = (e) => {
    setRemark(e.target.value);
    setError('');
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (!remark.trim()) {
      setError('Enter a remark for the patient');
      return;
    }
    onReject(remark.trim());
  };

  return (
    <Modal show onHide={busy ? undefined : onCancel} centered contentClassName="confirm-modal">
      <form onSubmit={onSubmit}>
        <Modal.Header closeButton={!busy}>
          <Modal.Title as="h2">Reject request</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Tell {appointment.patient.fullName} why you cannot take this appointment.</p>
          <FormField
            label="Remark"
            as="textarea"
            rows={3}
            maxLength={MAX_REMARK_LENGTH}
            value={remark}
            onChange={onChange}
            error={error}
            hint={`${remark.length}/${MAX_REMARK_LENGTH} characters`}
            autoFocus
          />
        </Modal.Body>
        <Modal.Footer>
          <Button variant="quiet" onClick={onCancel} disabled={busy}>Cancel</Button>
          <SubmitButton variant="danger" submitting={busy}>Reject request</SubmitButton>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
