import { useCallback } from 'react';
import { Button } from 'react-bootstrap';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { adminApi } from '../../api/admin/adminApi';
import { specializationApi } from '../../api/common/specializationApi';
import DoctorEditor from '../../components/admin/DoctorEditor';
import AsyncContent from '../../components/common/AsyncContent';
import PageHeader from '../../components/common/PageHeader';
import { useFetch } from '../../hooks/useFetch';

const NO_DOCTOR = { data: null };

export default function DoctorForm() {
  const { id } = useParams();
  const fetchDoctor = useCallback(() => (id ? adminApi.getDoctor(id) : Promise.resolve(NO_DOCTOR)), [id]);
  const doctor = useFetch(fetchDoctor);
  const specializations = useFetch(specializationApi.list);

  return (
    <>
      <PageHeader
        title={id ? 'Edit doctor' : 'Add doctor'}
        subtitle={id ? "Changes the doctor's profile and login email." : "Creates the doctor's profile and their login."}
        actions={(
          <Button as={Link} to="/admin/doctors" variant="outline-secondary">
            <ArrowLeft size={16} className="me-1" aria-hidden="true" /> Back to doctors
          </Button>
        )}
      />
      <AsyncContent request={doctor}>
        <AsyncContent request={specializations}>
          <DoctorEditor doctor={doctor.data} specializations={specializations.data ?? []} />
        </AsyncContent>
      </AsyncContent>
    </>
  );
}
