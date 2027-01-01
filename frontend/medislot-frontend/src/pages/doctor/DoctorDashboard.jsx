import { Link } from 'react-router-dom';
import { doctorApi } from '../../api/doctor/doctorApi';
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

  return (
    <>
      <PageHeader
        title={`Welcome, ${user.fullName}`}
        subtitle="Your requests and appointments are organised into three lists."
      />

      {dashboard.error && <ErrorAlert message={dashboard.error} onRetry={dashboard.reload} />}
      <nav className="panel count-strip page-section" aria-label="Your lists">
        {COUNTS.map(({ path, label, text, countKey }) => (
          <Link key={path} to={path} className={dashboard.data?.[countKey] ? '' : 'is-zero'}>
            <strong>{dashboard.data?.[countKey] ?? '–'}</strong>
            <span className="count-label">{label}</span>
            <span>{text}</span>
          </Link>
        ))}
      </nav>

      <section className="page-section">
        <SectionHeading title="Today" />
        <TodaySchedule request={today} />
      </section>
    </>
  );
}
