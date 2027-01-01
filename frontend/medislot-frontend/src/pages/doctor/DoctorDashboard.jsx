import { doctorApi } from '../../api/doctor/doctorApi';
import CountStrip from '../../components/common/CountStrip';
import ErrorAlert from '../../components/common/ErrorAlert';
import PageHeader from '../../components/common/PageHeader';
import SectionHeading from '../../components/common/SectionHeading';
import TodaySchedule from '../../components/doctor/TodaySchedule';
import { MENU } from '../../config/menuConfig';
import { useAuth } from '../../hooks/useAuth';
import { useFetch } from '../../hooks/useFetch';

const SUMMARIES = {
  '/doctor/requests': { countKey: 'pendingRequests', text: 'Requests waiting for your decision' },
  '/doctor/today': { countKey: 'todayAppointments', text: 'Patients you see today' },
  '/doctor/upcoming': { countKey: 'upcomingAppointments', text: 'Confirmed from tomorrow onwards' },
};

const COUNTS = MENU.DOCTOR
  .filter((item) => SUMMARIES[item.path])
  .map((item) => ({ ...item, ...SUMMARIES[item.path] }));

export default function DoctorDashboard() {
  const { user } = useAuth();
  const dashboard = useFetch(doctorApi.getDashboard);
  const today = useFetch(doctorApi.listToday);
  const counts = COUNTS.map((item) => ({ ...item, count: dashboard.data?.[item.countKey] }));

  return (
    <>
      <PageHeader
        title={`Welcome, ${user.fullName}`}
        subtitle="Your requests and appointments are organised into three lists."
      />

      {dashboard.error && <ErrorAlert message={dashboard.error} onRetry={dashboard.reload} />}
      <CountStrip label="Your lists" items={counts} />

      <section className="page-section">
        <SectionHeading title="Today" />
        <TodaySchedule request={today} />
      </section>
    </>
  );
}
