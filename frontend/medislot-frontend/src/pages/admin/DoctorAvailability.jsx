import { useCallback } from 'react';
import { Button } from 'react-bootstrap';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { adminApi } from '../../api/admin/adminApi';
import PageHeader from '../../components/common/PageHeader';
import WeeklyTimings from '../../components/common/WeeklyTimings';

export default function DoctorAvailability() {
  const { id } = useParams();
  const { state } = useLocation();
  const fetchTimings = useCallback(() => adminApi.listAvailability(id), [id]);

  return (
    <>
      <PageHeader
        title="Doctor availability"
        subtitle={state?.doctorName ? `Weekly timings for ${state.doctorName}` : 'Weekly timings patients can book'}
        actions={(
          <Button as={Link} to="/admin/doctors" variant="outline-secondary">
            <ArrowLeft size={16} className="me-1" aria-hidden="true" /> Back to doctors
          </Button>
        )}
      />
      <WeeklyTimings
        fetchTimings={fetchTimings}
        createTiming={(body) => adminApi.createAvailability(id, body)}
        updateTiming={adminApi.updateAvailability}
        deleteTiming={adminApi.deleteAvailability}
      />
    </>
  );
}
