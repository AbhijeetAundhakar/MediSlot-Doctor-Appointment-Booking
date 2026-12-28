import { Users } from 'lucide-react';
import PagePlaceholder from '../../components/common/PagePlaceholder';

export default function PatientsList() {
  return (
    <PagePlaceholder
      title="Patients"
      icon={Users}
      message="Registered patients will be listed here."
    />
  );
}
