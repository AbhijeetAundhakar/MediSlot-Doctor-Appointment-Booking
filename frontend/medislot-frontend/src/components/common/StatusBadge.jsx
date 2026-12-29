import { STATUS_VARIANT } from '../../constants/appointmentStatus';
import { statusLabel } from '../../utils/formatters';
import SoftBadge from './SoftBadge';

export default function StatusBadge({ status }) {
  return (
    <SoftBadge variant={STATUS_VARIANT[status] ?? 'secondary'}>
      {statusLabel(status)}
    </SoftBadge>
  );
}
