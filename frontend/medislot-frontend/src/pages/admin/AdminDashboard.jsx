import { Button, Card, Col, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { CalendarDays, Inbox, Plus, Stethoscope, Users } from 'lucide-react';
import { adminApi } from '../../api/admin/adminApi';
import DoctorCardGrid from '../../components/admin/DoctorCardGrid';
import AppointmentTable from '../../components/common/AppointmentTable';
import AsyncContent from '../../components/common/AsyncContent';
import EmptyState from '../../components/common/EmptyState';
import ErrorAlert from '../../components/common/ErrorAlert';
import SectionCard from '../../components/common/SectionCard';
import StatCard from '../../components/common/StatCard';
import WelcomeBanner from '../../components/common/WelcomeBanner';
import { useFetch } from '../../hooks/useFetch';

const DOCTORS_SHOWN = 3;
const APPOINTMENTS_SHOWN = 5;

const COUNTS = [
  { key: 'totalDoctors', label: 'Doctors', icon: Stethoscope },
  { key: 'totalPatients', label: 'Patients', icon: Users },
  { key: 'totalAppointments', label: 'Appointments', icon: CalendarDays },
  { key: 'pendingAppointments', label: 'Pending requests', icon: Inbox },
];

const fetchDoctors = () => adminApi.listDoctors({ size: DOCTORS_SHOWN });
const fetchAppointments = () => adminApi.listAppointments({ size: APPOINTMENTS_SHOWN });

export default function AdminDashboard() {
  const dashboard = useFetch(adminApi.getDashboard);
  const doctors = useFetch(fetchDoctors);
  const appointments = useFetch(fetchAppointments);
  const doctorList = doctors.data?.content ?? [];
  const appointmentList = appointments.data?.content ?? [];

  return (
    <>
      <WelcomeBanner
        text="Add doctors to the hospital and set the weekly timings patients can book."
        action={(
          <Button as={Link} to="/admin/doctors/new" variant="light">
            <Plus size={18} className="me-1" aria-hidden="true" /> Add doctor
          </Button>
        )}
      />

      {dashboard.error && <ErrorAlert message={dashboard.error} onRetry={dashboard.reload} />}
      <Row className="g-3 mb-4">
        {COUNTS.map(({ key, label, icon }) => (
          <Col key={key} xs={6} xl={3}>
            <StatCard icon={icon} label={label} value={dashboard.data?.[key] ?? '–'} />
          </Col>
        ))}
      </Row>

      <SectionCard
        title="Doctors"
        className="mb-4"
        flush
        action={<Button as={Link} to="/admin/doctors" size="sm" variant="outline-primary">View all</Button>}
      >
        <AsyncContent
          request={doctors}
          isEmpty={doctorList.length === 0}
          empty={<EmptyState icon={Stethoscope} title="No doctors yet" message="Add the first doctor to start taking bookings." />}
        >
          <Card.Body className="bg-body-tertiary">
            <DoctorCardGrid doctors={doctorList} />
          </Card.Body>
        </AsyncContent>
      </SectionCard>

      <SectionCard
        title="Appointments"
        subtitle="Latest dates first"
        flush
        action={<Button as={Link} to="/admin/appointments" size="sm" variant="outline-primary">View all</Button>}
      >
        <AsyncContent
          request={appointments}
          isEmpty={appointmentList.length === 0}
          empty={<EmptyState title="No appointments yet" message="Requests from patients will appear here." />}
        >
          <AppointmentTable appointments={appointmentList} person={['patient', 'doctor']} />
        </AsyncContent>
      </SectionCard>
    </>
  );
}
