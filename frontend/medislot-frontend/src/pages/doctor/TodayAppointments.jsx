import { Card } from 'react-bootstrap';
import { doctorApi } from '../../api/doctor/doctorApi';
import PageHeader from '../../components/common/PageHeader';
import RefreshButton from '../../components/common/RefreshButton';
import TodaySchedule from '../../components/doctor/TodaySchedule';
import { useFetch } from '../../hooks/useFetch';
import { todayIso } from '../../utils/dateRules';
import { formatDate } from '../../utils/formatters';

export default function TodayAppointments() {
  const today = useFetch(doctorApi.listToday);

  return (
    <>
      <PageHeader
        title="Today's list"
        subtitle={`Confirmed appointments for ${formatDate(todayIso())}.`}
        actions={<RefreshButton onClick={today.reload} />}
      />
      <Card className="overflow-hidden">
        <TodaySchedule request={today} />
      </Card>
    </>
  );
}
