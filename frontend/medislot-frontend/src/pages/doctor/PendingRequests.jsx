import { Inbox } from 'lucide-react';
import PagePlaceholder from '../../components/common/PagePlaceholder';

export default function PendingRequests() {
  return (
    <PagePlaceholder
      title="Pending requests"
      icon={Inbox}
      message="Appointment requests waiting for your decision will be listed here."
    />
  );
}
