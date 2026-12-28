import { Button, Table } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { Clock } from 'lucide-react';
import Avatar from '../common/Avatar';
import SoftBadge from '../common/SoftBadge';

export default function DoctorsTable({ doctors }) {
  return (
    <Table responsive hover className="mb-0 text-nowrap">
      <thead>
        <tr>
          <th>Doctor</th>
          <th>Specialization</th>
          <th>Qualification</th>
          <th>Experience</th>
          <th>Phone</th>
          <th>Status</th>
          <th><span className="visually-hidden">Actions</span></th>
        </tr>
      </thead>
      <tbody>
        {doctors.map((doctor) => (
          <tr key={doctor.id}>
            <td>
              <div className="d-flex align-items-center gap-3">
                <Avatar name={doctor.fullName} />
                <div>
                  <div className="fw-semibold">{doctor.fullName}</div>
                  <div className="small text-secondary">{doctor.email}</div>
                </div>
              </div>
            </td>
            <td>{doctor.specialization}</td>
            <td>{doctor.qualification || '—'}</td>
            <td>{doctor.experienceYears == null ? '—' : `${doctor.experienceYears} yrs`}</td>
            <td>{doctor.phone || '—'}</td>
            <td>
              <SoftBadge variant={doctor.active ? 'success' : 'secondary'}>
                {doctor.active ? 'Active' : 'Inactive'}
              </SoftBadge>
            </td>
            <td className="text-end">
              <Button
                as={Link}
                to={`/admin/doctors/${doctor.id}/availability`}
                state={{ doctorName: doctor.fullName }}
                size="sm"
                variant="outline-primary"
              >
                <Clock size={15} className="me-1" aria-hidden="true" /> Timings
              </Button>
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
