import { Button, Table } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { Clock, Pencil, Power } from 'lucide-react';
import { formatExperience } from '../../utils/formatters';
import Avatar from '../common/Avatar';
import SoftBadge from '../common/SoftBadge';

function credentials({ qualification, experienceYears }) {
  return [qualification, formatExperience(experienceYears)].filter(Boolean).join(' · ');
}

// The activate/deactivate button is shown only when `onToggleActive` is given.
export default function DoctorsTable({ doctors, onToggleActive }) {
  return (
    <Table responsive hover className="mb-0 text-nowrap">
      <thead>
        <tr>
          <th>Doctor</th>
          <th>Specialization</th>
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
            <td>
              <div>{doctor.specialization}</div>
              <div className="small text-secondary">{credentials(doctor)}</div>
            </td>
            <td>{doctor.phone || '—'}</td>
            <td>
              <SoftBadge variant={doctor.active ? 'success' : 'secondary'}>
                {doctor.active ? 'Active' : 'Inactive'}
              </SoftBadge>
            </td>
            <td>
              <div className="d-flex justify-content-end gap-2">
                <Button as={Link} to={`/admin/doctors/${doctor.id}/edit`} size="sm" variant="outline-primary">
                  <Pencil size={15} className="me-1" aria-hidden="true" /> Edit
                </Button>
                <Button
                  as={Link}
                  to={`/admin/doctors/${doctor.id}/availability`}
                  state={{ doctorName: doctor.fullName }}
                  size="sm"
                  variant="outline-primary"
                >
                  <Clock size={15} className="me-1" aria-hidden="true" /> Timings
                </Button>
                {onToggleActive && (
                  <Button
                    size="sm"
                    variant={doctor.active ? 'outline-danger' : 'outline-success'}
                    onClick={() => onToggleActive(doctor)}
                  >
                    <Power size={15} className="me-1" aria-hidden="true" /> {doctor.active ? 'Deactivate' : 'Activate'}
                  </Button>
                )}
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
