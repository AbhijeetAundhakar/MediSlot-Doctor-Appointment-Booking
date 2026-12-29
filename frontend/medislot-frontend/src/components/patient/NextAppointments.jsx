import { Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { patientApi } from '../../api/patient/patientApi';
import { useFetch } from '../../hooks/useFetch';
import AppointmentTable from '../common/AppointmentTable';
import AsyncContent from '../common/AsyncContent';
import EmptyState from '../common/EmptyState';
import SectionCard from '../common/SectionCard';

const APPOINTMENTS_SHOWN = 5;

const fetchNextAppointments = () => patientApi.listAppointments({ upcoming: true, size: APPOINTMENTS_SHOWN });

export default function NextAppointments() {
  const appointments = useFetch(fetchNextAppointments);
  const list = appointments.data?.content ?? [];

  return (
    <SectionCard
      title="Next appointments"
      action={<Link to="/patient/appointments" className="fw-medium text-decoration-none">View all</Link>}
      className="mb-4"
      flush
    >
      <AsyncContent
        request={appointments}
        isEmpty={list.length === 0}
        empty={(
          <EmptyState
            title="No upcoming appointments"
            message="Find a doctor and send a request to see it here."
            action={<Button as={Link} to="/patient/doctors">Find a doctor</Button>}
          />
        )}
      >
        <AppointmentTable appointments={list} person="doctor" />
      </AsyncContent>
    </SectionCard>
  );
}
