import { useCallback, useState } from 'react';
import { Button, Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Plus, Stethoscope } from 'lucide-react';
import { adminApi } from '../../api/admin/adminApi';
import DoctorCardGrid from '../../components/admin/DoctorCardGrid';
import ListFooter from '../../components/admin/ListFooter';
import SearchForm from '../../components/admin/SearchForm';
import AsyncContent from '../../components/common/AsyncContent';
import ConfirmModal from '../../components/common/ConfirmModal';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import { useFetch } from '../../hooks/useFetch';
import { getErrorMessage } from '../../utils/errorMessage';

const PAGE_SIZE = 9;

function toggleMessage({ fullName, active }) {
  return active
    ? `${fullName} will no longer be able to log in, and patients cannot book them. Existing appointments are kept.`
    : `${fullName} will be able to log in again, and patients can book them.`;
}

export default function DoctorsList() {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [toggling, setToggling] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchDoctors = useCallback(
    () => adminApi.listDoctors({ q: query || undefined, page, size: PAGE_SIZE }),
    [query, page],
  );
  const doctors = useFetch(fetchDoctors);

  const onSearch = (text) => {
    setPage(0);
    setQuery(text);
  };

  const onToggleActive = async () => {
    setSaving(true);
    try {
      await adminApi.setDoctorActive(toggling.id, !toggling.active);
      toast.success(toggling.active ? 'Doctor deactivated' : 'Doctor activated');
      setToggling(null);
      doctors.reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const list = doctors.data?.content ?? [];

  return (
    <>
      <PageHeader
        title="Doctors"
        subtitle="Everyone who can receive appointments, and their weekly timings."
        actions={(
          <Button as={Link} to="/admin/doctors/new">
            <Plus size={18} className="me-1" aria-hidden="true" /> Add doctor
          </Button>
        )}
      />

      <Card className="overflow-hidden">
        <Card.Header className="py-3">
          <SearchForm label="Search doctors" placeholder="Search name or email" onSearch={onSearch} />
        </Card.Header>

        <AsyncContent
          request={doctors}
          isEmpty={list.length === 0}
          empty={(
            <EmptyState
              icon={Stethoscope}
              title={query ? 'No matching doctors' : 'No doctors yet'}
              message={query ? 'No doctors match this search.' : 'Add the first doctor to start taking bookings.'}
            />
          )}
        >
          <Card.Body className="bg-body-tertiary">
            <DoctorCardGrid doctors={list} onToggleActive={setToggling} />
          </Card.Body>
          {doctors.data && <ListFooter data={doctors.data} noun="doctor" onPageChange={setPage} />}
        </AsyncContent>
      </Card>

      {toggling && (
        <ConfirmModal
          show
          title={toggling.active ? 'Deactivate doctor' : 'Activate doctor'}
          message={toggleMessage(toggling)}
          confirmLabel={toggling.active ? 'Deactivate' : 'Activate'}
          confirmVariant={toggling.active ? 'danger' : 'primary'}
          busy={saving}
          onConfirm={onToggleActive}
          onCancel={() => setToggling(null)}
        />
      )}
    </>
  );
}
