import { formatDate, statusLabel } from '../../utils/formatters';
import Avatar from '../common/Avatar';

export default function PatientsTable({ patients }) {
  return (
    <table className="people-table">
      <thead>
        <tr className="list-head">
          <th>Patient</th>
          <th>Phone</th>
          <th>Date of birth</th>
          <th>Gender</th>
        </tr>
      </thead>
      <tbody>
        {patients.map((patient) => (
          <tr key={patient.id}>
            <td>
              <div className="people-name">
                <Avatar name={patient.fullName} />
                <div className="appointment-who">
                  <strong>{patient.fullName}</strong>
                  <span>{patient.email}</span>
                </div>
              </div>
            </td>
            <td data-label="Phone">{patient.phone || '—'}</td>
            <td data-label="Date of birth">{formatDate(patient.dateOfBirth) || '—'}</td>
            <td data-label="Gender">{patient.gender ? statusLabel(patient.gender) : '—'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
