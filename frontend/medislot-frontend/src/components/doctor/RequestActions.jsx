import { Button } from 'react-bootstrap';
import { isPastSlot } from '../../utils/dateRules';

export default function RequestActions({ appointment, onApprove, onReject }) {
  const passed = isPastSlot(appointment.appointmentDate, appointment.startTime);

  return (
    <div className="request-actions">
      {passed
        ? <span>Time has passed</span>
        : <Button variant="ink" onClick={() => onApprove(appointment)}>Approve</Button>}
      <Button variant="line" className="btn-reject" onClick={() => onReject(appointment)}>Reject</Button>
    </div>
  );
}
