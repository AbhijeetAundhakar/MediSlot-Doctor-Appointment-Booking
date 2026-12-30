import { doctorApi } from '../../api/doctor/doctorApi';
import PageHeader from '../../components/common/PageHeader';
import WeeklyTimings from '../../components/common/WeeklyTimings';

export default function MyAvailability() {
  return (
    <>
      <PageHeader
        title="My availability"
        subtitle="Weekly timings patients can book. The admin can also change them. Existing appointments are not affected."
      />
      <WeeklyTimings
        fetchTimings={doctorApi.listAvailability}
        createTiming={doctorApi.createAvailability}
        updateTiming={doctorApi.updateAvailability}
        deleteTiming={doctorApi.deleteAvailability}
        halfHourStartsOnly
        deleteNote="Patients can no longer book this time. Existing appointments and requests stay as they are."
      />
    </>
  );
}
