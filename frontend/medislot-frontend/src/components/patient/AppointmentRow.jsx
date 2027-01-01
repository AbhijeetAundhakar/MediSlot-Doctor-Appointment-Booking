import { isPastSlot } from '../../utils/dateRules';
import { formatTime } from '../../utils/formatters';
import StatusBadge from '../common/StatusBadge';
import DateTile from './DateTile';

export default function AppointmentRow({ appointment, action }) {
  const { appointmentDate, startTime, endTime, doctor, reason, doctorRemark, status } = appointment;
  const claimed = status === 'CONFIRMED' && !isPastSlot(appointmentDate, startTime);

  return (
    <li className="appointment-row">
      <DateTile isoDate={appointmentDate} claimed={claimed} />
      <div className="appointment-who">
        <strong>{doctor.fullName}</strong>
        <span>{doctor.specialization}</span>
        <span className="appointment-time">{formatTime(startTime)} – {formatTime(endTime)}</span>
      </div>
      <div className="appointment-why">
        <p>{reason}</p>
        {doctorRemark && <p className="appointment-remark"><strong>Doctor&apos;s remark:</strong> {doctorRemark}</p>}
      </div>
      <div className="appointment-status"><StatusBadge status={status} /></div>
      {action && <div className="appointment-action">{action}</div>}
    </li>
  );
}
