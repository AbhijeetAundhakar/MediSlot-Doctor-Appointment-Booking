import { formatTime } from '../../utils/formatters';
import StatusBadge from '../common/StatusBadge';

// `marker` is 'Now' or 'Next' for the one appointment the doctor should look at first.
export default function ScheduleRow({ appointment, marker, passed = false }) {
  const { startTime, endTime, patient, reason, status } = appointment;

  return (
    <li className={`schedule-row${passed ? ' is-passed' : ''}`}>
      <div className={`schedule-time${marker ? ' is-current' : ''}`}>
        {marker && <span>{marker}</span>}
        <strong>{formatTime(startTime)}</strong>
        <span>to {formatTime(endTime)}</span>
      </div>
      <div className="appointment-who">
        <strong>{patient.fullName}</strong>
        <span>{patient.phone || 'No phone number'}</span>
      </div>
      <p className="schedule-reason">{reason}</p>
      <div className="schedule-status"><StatusBadge status={status} /></div>
    </li>
  );
}
