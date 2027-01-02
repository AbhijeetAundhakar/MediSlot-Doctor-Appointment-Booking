import { useCallback, useState } from 'react';
import { Stethoscope } from 'lucide-react';
import { doctorDirectoryApi } from '../../api/common/doctorDirectoryApi';
import { specializationApi } from '../../api/common/specializationApi';
import AsyncContent from '../../components/common/AsyncContent';
import ChipFilter from '../../components/common/ChipFilter';
import EmptyState from '../../components/common/EmptyState';
import ErrorAlert from '../../components/common/ErrorAlert';
import Loader from '../../components/common/Loader';
import PageHeader from '../../components/common/PageHeader';
import DoctorCard from '../../components/patient/DoctorCard';
import { useFetch } from '../../hooks/useFetch';

export default function FindDoctors() {
  const [specializationId, setSpecializationId] = useState('');
  const fetchSpecializations = useCallback(() => specializationApi.list(), []);
  const fetchDoctors = useCallback(
    () => doctorDirectoryApi.list({ specializationId: specializationId || undefined }),
    [specializationId],
  );

  const specializations = useFetch(fetchSpecializations);
  const doctors = useFetch(fetchDoctors);

  if (specializations.loading) return <Loader />;
  if (specializations.error) {
    return <ErrorAlert message={specializations.error} onRetry={specializations.reload} />;
  }

  const list = doctors.data?.content ?? [];
  const options = [
    { value: '', label: 'All' },
    ...(specializations.data ?? []).map(({ id, name }) => ({ value: id, label: name })),
  ];

  return (
    <>
      <PageHeader title="Find doctors" subtitle="Choose a doctor to see their free slots." />
      <ChipFilter label="Filter by specialization" options={options} value={specializationId} onChange={setSpecializationId} />

      <AsyncContent
        request={doctors}
        isEmpty={list.length === 0}
        empty={(
          <div className="panel">
            <EmptyState icon={Stethoscope} title="No doctors found" message="Try another specialization." />
          </div>
        )}
      >
        <div className="doctor-grid">
          {list.map((doctor) => <DoctorCard key={doctor.id} doctor={doctor} />)}
        </div>
      </AsyncContent>
    </>
  );
}
