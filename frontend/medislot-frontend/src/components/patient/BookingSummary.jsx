import { Card } from 'react-bootstrap';
import { formatDate, formatExperience, formatTime } from '../../utils/formatters';
import Avatar from '../common/Avatar';
import StatusBadge from '../common/StatusBadge';
import SubmitButton from '../common/SubmitButton';

export default function BookingSummary({ doctor, date, startTime, submitting }) {
  const rows = [
    { label: 'Date', value: formatDate(date) || 'Not selected' },
    { label: 'Time', value: formatTime(startTime) || 'Not selected' },
    { label: 'Status after sending', value: <StatusBadge status="PENDING" /> },
  ];

  return (
    <Card className="sticky-summary">
      <Card.Body>
        <h2 className="h6 mb-3">Your appointment</h2>
        <div className="d-flex align-items-center gap-3 rounded-3 bg-body-tertiary p-3 mb-3">
          <Avatar name={doctor.fullName} size="lg" />
          <div className="min-w-0">
            <div className="fw-semibold text-truncate">{doctor.fullName}</div>
            <div className="small text-secondary">{doctor.specialization}</div>
            <div className="small text-secondary">{doctor.qualification || 'Qualification not listed'}</div>
            <div className="small text-secondary">{formatExperience(doctor.experienceYears)}</div>
          </div>
        </div>
        <dl className="mb-3">
          {rows.map((row) => (
            <div key={row.label} className="d-flex justify-content-between gap-3 py-2 border-bottom">
              <dt className="fw-normal text-secondary">{row.label}</dt>
              <dd className="fw-semibold text-end mb-0">{row.value}</dd>
            </div>
          ))}
        </dl>
        <SubmitButton submitting={submitting} size="lg" className="w-100">Send request</SubmitButton>
        <p className="small text-secondary text-center mt-3 mb-0">The doctor reviews every request before it is confirmed.</p>
      </Card.Body>
    </Card>
  );
}
