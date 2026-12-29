import { Table } from 'react-bootstrap';
import { formatDate, statusLabel } from '../../utils/formatters';
import Avatar from '../common/Avatar';

export default function PatientsTable({ patients }) {
  return (
    <Table responsive hover className="mb-0 text-nowrap">
      <thead>
        <tr>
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
              <div className="d-flex align-items-center gap-3">
                <Avatar name={patient.fullName} />
                <div>
                  <div className="fw-semibold">{patient.fullName}</div>
                  <div className="small text-secondary">{patient.email}</div>
                </div>
              </div>
            </td>
            <td>{patient.phone || '—'}</td>
            <td>{formatDate(patient.dateOfBirth) || '—'}</td>
            <td>{patient.gender ? statusLabel(patient.gender) : '—'}</td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
