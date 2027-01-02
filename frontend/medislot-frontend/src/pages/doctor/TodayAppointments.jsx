import { doctorApi } from '../../api/doctor/doctorApi';
import PageHeader from '../../components/common/PageHeader';
import RefreshButton from '../../components/common/RefreshButton';
import TodaySchedule from '../../components/doctor/TodaySchedule';
import { useFetch } from '../../hooks/useFetch';
import { todayIso } from '../../utils/dateRules';
import { formatLongDate } from '../../utils/formatters';

export default function TodayAppointments() {
  const today = useFetch(doctorApi.listToday);

  return (
    <>
      <PageHeader
        title="Today's list"
        subtitle={`Confirmed appointments for ${formatLongDate(todayIso())}.`}
        actions={<RefreshButton onClick={today.reload} />}
      />
      <TodaySchedule request={today} />
    </>
  );
}
