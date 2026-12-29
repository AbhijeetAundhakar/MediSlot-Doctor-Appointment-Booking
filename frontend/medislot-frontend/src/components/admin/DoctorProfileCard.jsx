import { Button, Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { BriefcaseMedical, Clock, GraduationCap, Mail, Pencil, Phone, Power } from 'lucide-react';
import { formatExperience } from '../../utils/formatters';
import Avatar from '../common/Avatar';
import SoftBadge from '../common/SoftBadge';

function doctorDetails({ email, phone, qualification, experienceYears }) {
  return [
    { key: 'email', icon: Mail, text: email },
    { key: 'phone', icon: Phone, text: phone || 'Phone not listed' },
    { key: 'qualification', icon: GraduationCap, text: qualification || 'Qualification not listed' },
    { key: 'experience', icon: BriefcaseMedical, text: formatExperience(experienceYears) },
  ];
}

// The activate/deactivate button is shown only when `onToggleActive` is given.
export default function DoctorProfileCard({ doctor, onToggleActive }) {
  return (
    <Card className="h-100 card-hover">
      <Card.Body className="d-flex flex-column">
        <div className="d-flex align-items-center gap-3 mb-3">
          <Avatar name={doctor.fullName} size="lg" />
          <div className="min-w-0">
            <h3 className="h6 text-break mb-1">{doctor.fullName}</h3>
            <SoftBadge>{doctor.specialization}</SoftBadge>
          </div>
        </div>

        <ul className="list-unstyled text-secondary border-top pt-3 mb-3">
          {doctorDetails(doctor).map(({ key, icon: Icon, text }) => (
            <li key={key} className="d-flex align-items-center gap-2 mb-2">
              <Icon size={16} className="flex-shrink-0" aria-hidden="true" />
              <span className="text-truncate" title={text}>{text}</span>
            </li>
          ))}
        </ul>

        <div className="d-flex gap-2 mt-auto">
          <Button as={Link} to={`/admin/doctors/${doctor.id}/edit`} size="sm" variant="outline-primary" className="flex-fill">
            <Pencil size={15} className="me-1" aria-hidden="true" /> Edit
          </Button>
          <Button
            as={Link}
            to={`/admin/doctors/${doctor.id}/availability`}
            state={{ doctorName: doctor.fullName }}
            size="sm"
            variant="outline-primary"
            className="flex-fill"
          >
            <Clock size={15} className="me-1" aria-hidden="true" /> Timings
          </Button>
        </div>
      </Card.Body>

      <Card.Footer className="d-flex justify-content-between align-items-center py-3">
        <SoftBadge variant={doctor.active ? 'success' : 'secondary'}>
          {doctor.active ? 'Active' : 'Inactive'}
        </SoftBadge>
        {onToggleActive && (
          <Button
            size="sm"
            variant={doctor.active ? 'outline-danger' : 'outline-success'}
            onClick={() => onToggleActive(doctor)}
          >
            <Power size={15} className="me-1" aria-hidden="true" /> {doctor.active ? 'Deactivate' : 'Activate'}
          </Button>
        )}
      </Card.Footer>
    </Card>
  );
}
