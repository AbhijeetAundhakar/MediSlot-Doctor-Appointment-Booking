import { Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';

export default function DoctorsList() {
  return (
    <>
      <PageHeader
        title="Doctors"
        actions={<Button as={Link} to="/admin/doctors/new" size="sm">Add doctor</Button>}
      />
      <div className="alert alert-secondary">This page will be built in the next step.</div>
    </>
  );
}
