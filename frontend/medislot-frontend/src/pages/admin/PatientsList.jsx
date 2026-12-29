import { useCallback, useState } from 'react';
import { Card } from 'react-bootstrap';
import { Users } from 'lucide-react';
import { adminApi } from '../../api/admin/adminApi';
import ListFooter from '../../components/admin/ListFooter';
import PatientsTable from '../../components/admin/PatientsTable';
import SearchForm from '../../components/admin/SearchForm';
import AsyncContent from '../../components/common/AsyncContent';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import { useFetch } from '../../hooks/useFetch';

const PAGE_SIZE = 10;

export default function PatientsList() {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);

  const fetchPatients = useCallback(
    () => adminApi.listPatients({ q: query || undefined, page, size: PAGE_SIZE }),
    [query, page],
  );
  const patients = useFetch(fetchPatients);
  const list = patients.data?.content ?? [];

  const onSearch = (text) => {
    setPage(0);
    setQuery(text);
  };

  return (
    <>
      <PageHeader title="Patients" subtitle="Everyone who signed up to book appointments." />

      <Card className="overflow-hidden">
        <Card.Header className="py-3">
          <SearchForm label="Search patients" placeholder="Search name, email or phone" onSearch={onSearch} />
        </Card.Header>

        <AsyncContent
          request={patients}
          isEmpty={list.length === 0}
          empty={(
            <EmptyState
              icon={Users}
              title={query ? 'No matching patients' : 'No patients yet'}
              message={query ? 'No patients match this search.' : 'Patients appear here after they sign up.'}
            />
          )}
        >
          <PatientsTable patients={list} />
          {patients.data && <ListFooter data={patients.data} noun="patient" onPageChange={setPage} />}
        </AsyncContent>
      </Card>
    </>
  );
}
