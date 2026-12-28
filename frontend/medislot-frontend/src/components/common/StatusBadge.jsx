import { STATUS_VARIANT } from '../../constants/appointmentStatus';
import SoftBadge from './SoftBadge';

export default function StatusBadge({ status }) {
  return (
    <SoftBadge variant={STATUS_VARIANT[status] ?? 'secondary'}>
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </SoftBadge>
  );
}
