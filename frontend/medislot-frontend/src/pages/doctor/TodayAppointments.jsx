import { CalendarCheck } from 'lucide-react';
import PagePlaceholder from '../../components/common/PagePlaceholder';

export default function TodayAppointments() {
  return (
    <PagePlaceholder
      title="Today's list"
      icon={CalendarCheck}
      message="Your appointments for today will be listed here."
    />
  );
}
