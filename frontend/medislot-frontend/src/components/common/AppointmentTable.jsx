import { Table } from 'react-bootstrap';
import { formatDate, formatTime } from '../../utils/formatters';
import Avatar from './Avatar';
import StatusBadge from './StatusBadge';

const PERSON = {
  doctor: { label: 'Doctor', detail: (doctor) => doctor.specialization },
  patient: { label: 'Patient', detail: (patient) => patient.phone || 'No phone number' },
};

function PersonCell({ person, role }) {
  return (
    <td className="text-nowrap">
      <div className="d-flex align-items-center gap-3">
        <Avatar name={person.fullName} />
        <div>
          <div className="fw-semibold">{person.fullName}</div>
          <div className="small text-secondary">{PERSON[role].detail(person)}</div>
        </div>
      </div>
    </td>
  );
}

// `person` is who the reader needs to see: 'doctor' for patients, 'patient' for doctors, or a list of both for admins.
export default function AppointmentTable({ appointments, person, renderActions }) {
  const roles = [person].flat();

  return (
    <Table responsive hover className="mb-0">
      <thead>
        <tr className="text-nowrap">
          {roles.map((role) => <th key={role}>{PERSON[role].label}</th>)}
          <th>Date and time</th>
          <th>Reason</th>
          <th>Status</th>
          {renderActions && <th><span className="visually-hidden">Actions</span></th>}
        </tr>
      </thead>
      <tbody>
        {appointments.map((appointment) => (
          <tr key={appointment.id}>
            {roles.map((role) => <PersonCell key={role} role={role} person={appointment[role]} />)}
            <td className="text-nowrap">
              <div>{formatDate(appointment.appointmentDate)}</div>
              <div className="small text-secondary">
                {formatTime(appointment.startTime)} – {formatTime(appointment.endTime)}
              </div>
            </td>
            <td className="cell-text text-break">
              <div>{appointment.reason}</div>
              {appointment.doctorRemark && (
                <div className="small text-secondary">Doctor&apos;s remark: {appointment.doctorRemark}</div>
              )}
            </td>
            <td><StatusBadge status={appointment.status} /></td>
            {renderActions && <td className="text-end text-nowrap">{renderActions(appointment)}</td>}
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
