import { Button, Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';

function initials(name) {
  return (name || '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export default function DoctorCard({ doctor }) {
  const experience = doctor.experienceYears == null
    ? 'Experience not listed'
    : `${doctor.experienceYears} years experience`;

  return (
    <Card className="h-100">
      <Card.Body className="d-flex flex-column">
        <div className="d-flex align-items-center gap-2 mb-3">
          <div className="doctor-avatar rounded-circle bg-primary text-white d-flex align-items-center justify-content-center fw-semibold">
            {initials(doctor.fullName)}
          </div>
          <div className="min-w-0">
            <div className="fw-semibold text-truncate">{doctor.fullName}</div>
            <div className="small text-muted">{experience}</div>
            <span className="badge text-bg-light border">{doctor.specialization}</span>
          </div>
        </div>
        <div className="small text-muted mb-1">{doctor.qualification || 'Qualification not listed'}</div>
        <div className="small text-muted mb-3">{doctor.phone || 'Phone not listed'}</div>
        <Button as={Link} to={`/patient/doctors/${doctor.id}/book`} className="mt-auto">
          Book an appointment
        </Button>
      </Card.Body>
    </Card>
  );
}
