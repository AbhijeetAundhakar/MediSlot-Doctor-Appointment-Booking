import { useCallback, useState } from 'react';
import { Badge, Button, Form, Table } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/admin/adminApi';
import EmptyState from '../../components/common/EmptyState';
import ErrorAlert from '../../components/common/ErrorAlert';
import Loader from '../../components/common/Loader';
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
  const { data, loading, error, reload } = useFetch(fetchDoctors);

  const onSearch = (e) => {
    e.preventDefault();
    setPage(0);
    setQuery(search.trim());
  };

  const list = data?.content ?? [];

  return (
    <>
      <PageHeader
        title="Doctors"
        actions={<Button as={Link} to="/admin/doctors/new" size="sm">Add doctor</Button>}
      />

      <Form className="d-flex flex-wrap gap-2 mb-3" onSubmit={onSearch}>
        <Form.Control
          className="w-auto"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name or email"
          aria-label="Search doctors"
        />
        <Button type="submit" size="sm" variant="outline-primary">Search</Button>
      </Form>

      {loading && <Loader />}
      {error && <ErrorAlert message={error} onRetry={reload} />}
      {!loading && !error && list.length === 0 && (
        <EmptyState message={query ? 'No doctors match this search.' : 'No doctors yet.'} />
      )}
      {!loading && !error && list.length > 0 && (
        <>
          <Table responsive hover className="bg-white">
            <thead>
              <tr>
                <th>Name</th>
                <th>Timings</th>
                <th>Status</th>
                <th>Specialization</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Qualification</th>
                <th>Experience</th>
              </tr>
            </thead>
            <tbody>
              {list.map((doctor) => (
                <tr key={doctor.id}>
                  <td>{doctor.fullName}</td>
                  <td>
                    <Link to={`/admin/doctors/${doctor.id}/availability`}>Timings</Link>
                  </td>
                  <td>
                    <Badge bg={doctor.active ? 'success' : 'secondary'}>
                      {doctor.active ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td>{doctor.specialization}</td>
                  <td>{doctor.email}</td>
                  <td>{doctor.phone || '—'}</td>
                  <td>{doctor.qualification || '—'}</td>
                  <td>{doctor.experienceYears == null ? '—' : `${doctor.experienceYears} yrs`}</td>
                </tr>
              ))}
            </tbody>
          </Table>
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            onChange={setPage}
          />
        </>
      )}
    </>
  );
}
