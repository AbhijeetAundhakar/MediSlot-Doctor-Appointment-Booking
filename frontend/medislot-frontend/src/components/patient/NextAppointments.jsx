import { Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { patientApi } from '../../api/patient/patientApi';
import { useFetch } from '../../hooks/useFetch';
import AsyncContent from '../common/AsyncContent';
import EmptyState from '../common/EmptyState';
import AppointmentRow from '../common/AppointmentRow';
import NextVisit from './NextVisit';
import SectionHeading from '../common/SectionHeading';

const APPOINTMENTS_SHOWN = 5;

const fetchNextAppointments = () => patientApi.listAppointments({ upcoming: true, size: APPOINTMENTS_SHOWN });

export default function NextAppointments() {
  const appointments = useFetch(fetchNextAppointments);
  const [next, ...later] = appointments.data?.content ?? [];

  return (
    <section className="page-section">
      <SectionHeading title="Next appointments" to="/patient/appointments" />
      <AsyncContent
        request={appointments}
        isEmpty={!next}
        empty={(
          <div className="panel">
            <EmptyState
              title="No upcoming appointments"
              message="Find a doctor and send a request to see it here."
              action={<Button as={Link} to="/patient/doctors" variant="ink">Find a doctor</Button>}
            />
          </div>
        )}
      >
        {next && (
          <div className="panel">
            <NextVisit appointment={next} />
            {later.length > 0 && (
              <ul className="appointment-list">
                {later.map((appointment) => <AppointmentRow key={appointment.id} appointment={appointment} />)}
              </ul>
            )}
          </div>
        )}
      </AsyncContent>
    </section>
  );
}
