import { useCallback, useState } from 'react';
import { Col, Form, Row } from 'react-bootstrap';
import { doctorDirectoryApi } from '../../api/common/doctorDirectoryApi';
import { specializationApi } from '../../api/common/specializationApi';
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

  return (
    <>
      <PageHeader title="Find doctors" />
      <Form.Select
        className="mb-3 w-auto"
        value={specializationId}
        onChange={(e) => setSpecializationId(e.target.value)}
        aria-label="Filter by specialization"
      >
        <option value="">All specializations</option>
        {(specializations.data ?? []).map((item) => (
          <option key={item.id} value={item.id}>{item.name}</option>
        ))}
      </Form.Select>

      {doctors.loading && <Loader />}
      {doctors.error && <ErrorAlert message={doctors.error} onRetry={doctors.reload} />}
      {!doctors.loading && !doctors.error && list.length === 0 && (
        <div className="alert alert-secondary">No doctors found.</div>
      )}
      {!doctors.loading && !doctors.error && list.length > 0 && (
        <Row className="g-3">
          {list.map((doctor) => (
            <Col key={doctor.id} md={6} xl={4}>
              <DoctorCard doctor={doctor} />
            </Col>
          ))}
        </Row>
      )}
    </>
  );
}
