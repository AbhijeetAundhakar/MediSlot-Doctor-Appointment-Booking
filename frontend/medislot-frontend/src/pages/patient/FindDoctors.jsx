import { useCallback, useState } from 'react';
import { Card, Col, Form, Row } from 'react-bootstrap';
import { Stethoscope } from 'lucide-react';
import { doctorDirectoryApi } from '../../api/common/doctorDirectoryApi';
import { specializationApi } from '../../api/common/specializationApi';
import AsyncContent from '../../components/common/AsyncContent';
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

  return (
    <>
      <PageHeader
        title="Find doctors"
        subtitle="Choose a doctor to see their free slots."
        actions={(
          <Form.Select
            value={specializationId}
            onChange={(e) => setSpecializationId(e.target.value)}
            aria-label="Filter by specialization"
          >
            <option value="">All specializations</option>
            {(specializations.data ?? []).map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </Form.Select>
        )}
      />

      <AsyncContent
        request={doctors}
        isEmpty={list.length === 0}
        empty={(
          <Card>
            <EmptyState icon={Stethoscope} title="No doctors found" message="Try another specialization." />
          </Card>
        )}
      >
        <Row className="g-3">
          {list.map((doctor) => (
            <Col key={doctor.id} md={6} xl={4}>
              <DoctorCard doctor={doctor} />
            </Col>
          ))}
        </Row>
      </AsyncContent>
    </>
  );
}
