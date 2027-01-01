import { useCallback, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { CalendarDays } from 'lucide-react';
import { adminApi } from '../../api/admin/adminApi';
import AppointmentFilters from '../../components/admin/AppointmentFilters';
import AppointmentList from '../../components/admin/AppointmentList';
import ListFooter from '../../components/admin/ListFooter';
import AsyncContent from '../../components/common/AsyncContent';
import EmptyState from '../../components/common/EmptyState';
import ErrorAlert from '../../components/common/ErrorAlert';
import PageHeader from '../../components/common/PageHeader';
import { useFetch } from '../../hooks/useFetch';

const PAGE_SIZE = 10;
const DOCTOR_OPTIONS = 50;
const NO_FILTERS = { status: '', doctorId: '', date: '' };

const fetchDoctorOptions = () => adminApi.listDoctors({ size: DOCTOR_OPTIONS });

// The dashboard's "Pending requests" count opens this page with that status already selected.
export default function AllAppointments() {
  const { state } = useLocation();
  const [filters, setFilters] = useState({ ...NO_FILTERS, status: state?.status ?? '' });
  const [page, setPage] = useState(0);

  const fetchAppointments = useCallback(
    () => adminApi.listAppointments({
      status: filters.status || undefined,
      doctorId: filters.doctorId || undefined,
      date: filters.date || undefined,
      page,
      size: PAGE_SIZE,
    }),
    [filters, page],
  );
  const appointments = useFetch(fetchAppointments);
  const doctors = useFetch(fetchDoctorOptions);
  const list = appointments.data?.content ?? [];

  const applyFilters = (nextFilters) => {
    setFilters(nextFilters);
    setPage(0);
  };

  const onFilterChange = (field, value) => applyFilters({ ...filters, [field]: value });

  return (
    <>
      <PageHeader title="Appointments" subtitle="Every appointment in the hospital, latest date first." />
      {doctors.error && <ErrorAlert message={doctors.error} onRetry={doctors.reload} />}

      <AppointmentFilters
        filters={filters}
        doctors={doctors.data?.content ?? []}
        onChange={onFilterChange}
        onClear={() => applyFilters(NO_FILTERS)}
      />

      <div className="panel">
        <AsyncContent
          request={appointments}
          isEmpty={list.length === 0}
          empty={(
            <EmptyState icon={CalendarDays} title="No appointments found" message="No appointments match these filters." />
          )}
        >
          <AppointmentList appointments={list} />
          {appointments.data && <ListFooter data={appointments.data} noun="appointment" onPageChange={setPage} />}
        </AsyncContent>
      </div>
    </>
  );
}
