import { isConfirmedAhead } from '../../utils/appointmentRules';
import { formatTime } from '../../utils/formatters';
import DateTile from '../common/DateTile';
import StatusBadge from '../common/StatusBadge';

function PersonBlock({ name, detail }) {
  return (
    <div className="appointment-who">
      <strong>{name}</strong>
      <span>{detail}</span>
    </div>
  );
}

function AppointmentItem({ appointment }) {
  const { appointmentDate, startTime, endTime, patient, doctor, reason, doctorRemark, status } = appointment;

  return (
    <li className="overview-row">
      <DateTile isoDate={appointmentDate} claimed={isConfirmedAhead(appointment)} />
      <span className="overview-time">{formatTime(startTime)} <span>to {formatTime(endTime)}</span></span>
      <PersonBlock name={patient.fullName} detail={patient.phone || 'No phone number'} />
      <PersonBlock name={doctor.fullName} detail={doctor.specialization} />
      <div className="appointment-why">
        <p>{reason}</p>
        {doctorRemark && <p className="appointment-remark"><strong>Doctor&apos;s remark:</strong> {doctorRemark}</p>}
      </div>
      <div className="overview-status"><StatusBadge status={status} /></div>
    </li>
  );
}

// The admin sees both sides of every appointment.
export default function AppointmentList({ appointments }) {
  return (
    <>
      <div className="overview-row list-head" aria-hidden="true">
        <span>Date</span>
        <span>Time</span>
        <span>Patient</span>
        <span>Doctor</span>
        <span>Reason</span>
        <span>Status</span>
      </div>
      <ul className="appointment-list">
        {appointments.map((appointment) => <AppointmentItem key={appointment.id} appointment={appointment} />)}
      </ul>
    </>
  );
}
