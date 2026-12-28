import { Table } from 'react-bootstrap';
import { formatDate, formatTime } from '../../utils/formatters';
import Avatar from './Avatar';
import StatusBadge from './StatusBadge';

const PERSON = {
  doctor: { label: 'Doctor', detail: (doctor) => doctor.specialization },
  patient: { label: 'Patient', detail: (patient) => patient.phone || 'No phone number' },
};

// `person` is who the reader sees in the first column: 'doctor' for patients, 'patient' for doctors.
export default function AppointmentTable({ appointments, person, renderActions }) {
  const { label, detail } = PERSON[person];

  return (
    <Table responsive hover className="mb-0">
      <thead>
        <tr className="text-nowrap">
          <th>{label}</th>
          <th>Date and time</th>
          <th>Reason</th>
          <th>Status</th>
          {renderActions && <th><span className="visually-hidden">Actions</span></th>}
        </tr>
      </thead>
      <tbody>
        {appointments.map((appointment) => (
          <tr key={appointment.id}>
            <td className="text-nowrap">
              <div className="d-flex align-items-center gap-3">
                <Avatar name={appointment[person].fullName} />
                <div>
                  <div className="fw-semibold">{appointment[person].fullName}</div>
                  <div className="small text-secondary">{detail(appointment[person])}</div>
                </div>
              </div>
            </td>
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
