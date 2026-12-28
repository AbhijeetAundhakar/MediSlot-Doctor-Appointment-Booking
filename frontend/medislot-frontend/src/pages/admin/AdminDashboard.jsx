import { useCallback } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { LayoutGrid, Plus, Stethoscope } from 'lucide-react';
import { adminApi } from '../../api/admin/adminApi';
import { specializationApi } from '../../api/common/specializationApi';
import DoctorsTable from '../../components/admin/DoctorsTable';
import AsyncContent from '../../components/common/AsyncContent';
import EmptyState from '../../components/common/EmptyState';
import SectionCard from '../../components/common/SectionCard';
import StatCard from '../../components/common/StatCard';
import WelcomeBanner from '../../components/common/WelcomeBanner';
import { useFetch } from '../../hooks/useFetch';

const DOCTORS_SHOWN = 5;

export default function AdminDashboard() {
  const fetchDoctors = useCallback(() => adminApi.listDoctors({ size: DOCTORS_SHOWN }), []);
  const fetchSpecializations = useCallback(() => specializationApi.list(), []);
  const doctors = useFetch(fetchDoctors);
  const specializations = useFetch(fetchSpecializations);
  const list = doctors.data?.content ?? [];

  return (
    <>
      <WelcomeBanner
        text="Add doctors to the hospital and set the weekly timings patients can book."
        action={(
          <Button as={Link} to="/admin/doctors/new" variant="light">
            <Plus size={18} className="me-1" aria-hidden="true" /> Add doctor
          </Button>
        )}
      />

      <Row className="g-3 mb-4">
        <Col sm={6}>
          <StatCard icon={Stethoscope} label="Doctors" value={doctors.data?.totalElements ?? '—'} />
        </Col>
        <Col sm={6}>
          <StatCard icon={LayoutGrid} label="Specializations" value={specializations.data?.length ?? '—'} />
        </Col>
      </Row>

      <SectionCard
        title="Doctors"
        className="mb-4"
        flush
        action={<Button as={Link} to="/admin/doctors" size="sm" variant="outline-primary">View all</Button>}
      >
        <AsyncContent
          request={doctors}
          isEmpty={list.length === 0}
          empty={<EmptyState icon={Stethoscope} title="No doctors yet" message="Add the first doctor to start taking bookings." />}
        >
          <DoctorsTable doctors={list} />
        </AsyncContent>
      </SectionCard>

      <SectionCard title="Recent appointments">
        <EmptyState title="Not available yet" message="Recent appointments across all doctors will be shown here." />
      </SectionCard>
    </>
  );
}
