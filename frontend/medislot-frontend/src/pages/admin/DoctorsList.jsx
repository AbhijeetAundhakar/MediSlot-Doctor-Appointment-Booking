import { useCallback, useState } from 'react';
import { Button, Card, Form, InputGroup } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { Plus, Search, Stethoscope } from 'lucide-react';
import { adminApi } from '../../api/admin/adminApi';
import DoctorsTable from '../../components/admin/DoctorsTable';
import AsyncContent from '../../components/common/AsyncContent';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import Pagination from '../../components/common/Pagination';
import { useFetch } from '../../hooks/useFetch';

const PAGE_SIZE = 10;

export default function DoctorsList() {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);

  const fetchDoctors = useCallback(
    () => adminApi.listDoctors({ q: query || undefined, page, size: PAGE_SIZE }),
    [query, page],
  );
  const doctors = useFetch(fetchDoctors);

  const onSearch = (e) => {
    e.preventDefault();
    setPage(0);
    setQuery(search.trim());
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
          <Form className="col-md-6 col-xl-4" onSubmit={onSearch}>
            <InputGroup>
              <InputGroup.Text><Search size={18} aria-hidden="true" /></InputGroup.Text>
              <Form.Control
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name or email"
                aria-label="Search doctors"
              />
              <Button type="submit" variant="outline-primary">Search</Button>
            </InputGroup>
          </Form>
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
          <DoctorsTable doctors={list} />
          <Card.Footer className="d-flex flex-wrap justify-content-between align-items-center gap-2 bg-white py-3">
            <span className="small text-secondary">
              {doctors.data?.totalElements} {doctors.data?.totalElements === 1 ? 'doctor' : 'doctors'}
            </span>
            <Pagination page={doctors.data?.page} totalPages={doctors.data?.totalPages} onChange={setPage} />
          </Card.Footer>
        </AsyncContent>
      </Card>
    </>
  );
}
