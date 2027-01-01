import { daysFromToday } from '../../utils/dateRules';
import { formatTime } from '../../utils/formatters';
import StatusBadge from '../common/StatusBadge';
import DateTile from '../common/DateTile';

function whenText(isoDate) {
  const days = daysFromToday(isoDate);
  if (days === 0) return 'Today';
  return days === 1 ? 'Tomorrow' : `In ${days} days`;
}

export default function NextVisit({ appointment }) {
  const { appointmentDate, startTime, endTime, doctor, reason, status } = appointment;
  const confirmed = status === 'CONFIRMED';

  return (
    <article className="next-visit">
      <DateTile isoDate={appointmentDate} size="lg" claimed={confirmed} />
      <div className="next-visit-body">
        <p className="next-visit-when">{whenText(appointmentDate)}, {formatTime(startTime)} – {formatTime(endTime)}</p>
        <h3>{doctor.fullName}</h3>
        <p>{doctor.specialization}</p>
        <p className="next-visit-reason">{reason}</p>
        <div className="next-visit-status">
          <StatusBadge status={status} />
          {!confirmed && <span>Waiting for the doctor to confirm</span>}
        </div>
      </div>
    </article>
  );
}
