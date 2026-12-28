import { Button, Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { BriefcaseMedical, GraduationCap, Phone } from 'lucide-react';
import { formatExperience } from '../../utils/formatters';
import Avatar from '../common/Avatar';
import SoftBadge from '../common/SoftBadge';

export default function DoctorCard({ doctor }) {
  const details = [
    { icon: BriefcaseMedical, text: formatExperience(doctor.experienceYears) },
    { icon: GraduationCap, text: doctor.qualification || 'Qualification not listed' },
    { icon: Phone, text: doctor.phone || 'Phone not listed' },
  ];

  return (
    <Card className="h-100 card-hover">
      <Card.Body className="d-flex flex-column">
        <div className="d-flex align-items-center gap-3 mb-3">
          <Avatar name={doctor.fullName} size="lg" />
          <div className="min-w-0">
            <h3 className="h6 text-truncate mb-1">{doctor.fullName}</h3>
            <SoftBadge>{doctor.specialization}</SoftBadge>
          </div>
        </div>
        <ul className="list-unstyled text-secondary border-top pt-3 mb-3">
          {details.map(({ icon: Icon, text }) => (
            <li key={text} className="d-flex align-items-center gap-2 mb-2">
              <Icon size={16} className="flex-shrink-0" aria-hidden="true" />
              <span className="text-truncate">{text}</span>
            </li>
          ))}
        </ul>
        <Button as={Link} to={`/patient/doctors/${doctor.id}/book`} className="mt-auto">
          Book an appointment
        </Button>
      </Card.Body>
    </Card>
  );
}
