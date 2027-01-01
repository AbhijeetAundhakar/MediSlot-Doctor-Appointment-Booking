import { isPastSlot } from '../../utils/dateRules';
import { formatTime } from '../../utils/formatters';
import DateTile from './DateTile';
import StatusBadge from './StatusBadge';

const PERSON_DETAIL = {
  doctor: (doctor) => doctor.specialization,
  patient: (patient) => patient.phone || 'No phone number',
};

// `person` is who the reader needs to see: 'doctor' for patients, 'patient' for doctors.
export default function AppointmentRow({ appointment, action, person = 'doctor' }) {
  const { appointmentDate, startTime, endTime, reason, doctorRemark, status } = appointment;
  const claimed = status === 'CONFIRMED' && !isPastSlot(appointmentDate, startTime);

  return (
    <li className="appointment-row">
      <DateTile isoDate={appointmentDate} claimed={claimed} />
      <div className="appointment-who">
        <strong>{appointment[person].fullName}</strong>
        <span>{PERSON_DETAIL[person](appointment[person])}</span>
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
