import { Badge } from 'react-bootstrap';
import { STATUS_VARIANT } from '../../constants/appointmentStatus';

export default function StatusBadge({ status }) {
  return <Badge bg={STATUS_VARIANT[status] ?? 'secondary'}>{status}</Badge>;
}
