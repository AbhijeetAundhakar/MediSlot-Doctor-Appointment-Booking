import { formatDate, formatExperience, formatTime } from '../../utils/formatters';
import StatusBadge from '../common/StatusBadge';
import SubmitButton from '../common/SubmitButton';
import DateTile from '../common/DateTile';

export default function BookingSummary({ doctor, date, startTime, submitting }) {
  return (
    <aside className="panel booking-summary" aria-label="Your appointment">
      <div className="booking-summary-head">
        <DateTile isoDate={date} claimed={Boolean(date && startTime)} />
        <div>
          <h2>Your appointment</h2>
          <p>{formatDate(date) || 'No date selected'}</p>
          <p className="booking-summary-time">{formatTime(startTime) || 'No time selected'}</p>
        </div>
      </div>

      <div className="booking-summary-doctor">
        <strong>{doctor.fullName}</strong>
        <span>{doctor.specialization}</span>
        <span>{doctor.qualification || 'Qualification not listed'}</span>
        <span>{formatExperience(doctor.experienceYears)}</span>
      </div>

      <div className="booking-summary-status">
        <span>Status after sending</span>
        <StatusBadge status="PENDING" />
      </div>
      <SubmitButton submitting={submitting} variant="ink" size="lg" className="w-100">Send request</SubmitButton>
      <p className="booking-summary-note">The doctor reviews every request before it is confirmed.</p>
    </aside>
  );
}
