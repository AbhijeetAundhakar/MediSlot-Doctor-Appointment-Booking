import { Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { formatExperience } from '../../utils/formatters';
import Avatar from '../common/Avatar';

export default function DoctorCard({ doctor }) {
  return (
    <article className="doctor-card">
      <div className="doctor-card-head">
        <Avatar name={doctor.fullName} size="lg" />
        <div className="min-w-0">
          <h3>{doctor.fullName}</h3>
          <p>{doctor.specialization}</p>
        </div>
      </div>
      <ul>
        <li>{formatExperience(doctor.experienceYears)}</li>
        <li>{doctor.qualification || 'Qualification not listed'}</li>
        <li>{doctor.phone || 'Phone not listed'}</li>
      </ul>
      <Button as={Link} to={`/patient/doctors/${doctor.id}/book`} variant="line" aria-label={`Book an appointment with ${doctor.fullName}`}>
        Book an appointment
      </Button>
    </article>
  );
}
