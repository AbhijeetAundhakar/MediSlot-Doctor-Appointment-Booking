import { CalendarClock } from 'lucide-react';
import PagePlaceholder from '../../components/common/PagePlaceholder';

export default function UpcomingAppointments() {
  return (
    <PagePlaceholder
      title="Upcoming"
      icon={CalendarClock}
      message="Your confirmed future appointments will be listed here."
    />
  );
}
