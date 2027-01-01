import { Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { Plus, Stethoscope } from 'lucide-react';
import { adminApi } from '../../api/admin/adminApi';
import AppointmentList from '../../components/admin/AppointmentList';
import DoctorCardGrid from '../../components/admin/DoctorCardGrid';
import AsyncContent from '../../components/common/AsyncContent';
import CountStrip from '../../components/common/CountStrip';
import EmptyState from '../../components/common/EmptyState';
import ErrorAlert from '../../components/common/ErrorAlert';
import PageHeader from '../../components/common/PageHeader';
import SectionHeading from '../../components/common/SectionHeading';
import { useAuth } from '../../hooks/useAuth';
import { useFetch } from '../../hooks/useFetch';

const DOCTORS_SHOWN = 3;
const APPOINTMENTS_SHOWN = 5;

const COUNTS = [
  { key: 'totalDoctors', label: 'Doctors', path: '/admin/doctors' },
  { key: 'totalPatients', label: 'Patients', path: '/admin/patients' },
  { key: 'totalAppointments', label: 'Appointments', path: '/admin/appointments' },
  { key: 'pendingAppointments', label: 'Pending requests', path: '/admin/appointments', state: { status: 'PENDING' } },
];

const fetchDoctors = () => adminApi.listDoctors({ size: DOCTORS_SHOWN });
const fetchAppointments = () => adminApi.listAppointments({ size: APPOINTMENTS_SHOWN });

export default function AdminDashboard() {
  const { user } = useAuth();
  const dashboard = useFetch(adminApi.getDashboard);
  const doctors = useFetch(fetchDoctors);
  const appointments = useFetch(fetchAppointments);
  const doctorList = doctors.data?.content ?? [];
  const appointmentList = appointments.data?.content ?? [];
  const counts = COUNTS.map((item) => ({ ...item, count: dashboard.data?.[item.key] }));

  return (
    <>
      <PageHeader
        title={`Welcome, ${user.fullName}`}
        subtitle="Add doctors to the hospital and set the weekly timings patients can book."
        actions={(
          <Button as={Link} to="/admin/doctors/new" variant="ink" size="lg">
            <Plus size={18} className="me-1" aria-hidden="true" /> Add doctor
          </Button>
        )}
      />

      {dashboard.error && <ErrorAlert message={dashboard.error} onRetry={dashboard.reload} />}
      <CountStrip label="Hospital totals" items={counts} />

      <section className="page-section">
        <SectionHeading title="Latest appointments" to="/admin/appointments" />
        <div className="panel">
          <AsyncContent
            request={appointments}
            isEmpty={appointmentList.length === 0}
            empty={<EmptyState title="No appointments yet" message="Requests from patients will appear here." />}
          >
            <AppointmentList appointments={appointmentList} />
          </AsyncContent>
        </div>
      </section>

      <section className="page-section">
        <SectionHeading title="Doctors" to="/admin/doctors" />
        <AsyncContent
          request={doctors}
          isEmpty={doctorList.length === 0}
          empty={(
            <div className="panel">
              <EmptyState icon={Stethoscope} title="No doctors yet" message="Add the first doctor to start taking bookings." />
            </div>
          )}
        >
          <DoctorCardGrid doctors={doctorList} />
        </AsyncContent>
      </section>
    </>
  );
}
