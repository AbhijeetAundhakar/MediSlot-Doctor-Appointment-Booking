import { Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { formatExperience } from '../../utils/formatters';
import Avatar from '../common/Avatar';
import SoftBadge from '../common/SoftBadge';

// The activate/deactivate button is shown only when `onToggleActive` is given.
export default function DoctorProfileCard({ doctor, onToggleActive }) {
  const { id, fullName, specialization, email, phone, qualification, experienceYears, active } = doctor;

  return (
    <article className={`doctor-card${active ? '' : ' is-inactive'}`}>
      <div className="doctor-card-head">
        <Avatar name={fullName} size="lg" />
        <div className="min-w-0">
          <h3>{fullName}</h3>
          <p>{specialization}</p>
        </div>
      </div>

      <ul>
        <li>{email}</li>
        <li>{phone || 'Phone not listed'}</li>
        <li>{qualification || 'Qualification not listed'}</li>
        <li>{formatExperience(experienceYears)}</li>
        <li className="doctor-card-status">
          <SoftBadge variant={active ? 'success' : 'secondary'}>{active ? 'Active' : 'Inactive'}</SoftBadge>
          {onToggleActive && (
            <Button variant="quiet" className={active ? 'btn-cancel' : ''} onClick={() => onToggleActive(doctor)}>
              {active ? 'Deactivate' : 'Activate'}
            </Button>
          )}
        </li>
      </ul>

      <div className="doctor-card-actions">
        <Button as={Link} to={`/admin/doctors/${id}/edit`} variant="line">Edit</Button>
        <Button as={Link} to={`/admin/doctors/${id}/availability`} state={{ doctorName: fullName }} variant="line">
          Timings
        </Button>
      </div>
    </article>
  );
}
