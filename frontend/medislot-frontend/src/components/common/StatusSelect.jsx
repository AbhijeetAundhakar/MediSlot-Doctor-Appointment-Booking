import { Form } from 'react-bootstrap';
import { STATUS_VARIANT } from '../../constants/appointmentStatus';
import { statusLabel } from '../../utils/formatters';

export default function StatusSelect({ value, onChange }) {
  return (
    <Form.Select value={value} onChange={onChange} aria-label="Filter by status">
      <option value="">All statuses</option>
      {Object.keys(STATUS_VARIANT).map((status) => (
        <option key={status} value={status}>{statusLabel(status)}</option>
      ))}
    </Form.Select>
  );
}
