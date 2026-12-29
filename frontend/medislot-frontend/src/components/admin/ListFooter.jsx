import { Card } from 'react-bootstrap';
import Pagination from '../common/Pagination';

export default function ListFooter({ data, noun, onPageChange }) {
  const { page, totalPages, totalElements } = data;

  return (
    <Card.Footer className="d-flex flex-wrap justify-content-between align-items-center gap-2 bg-white py-3">
      <span className="small text-secondary">{totalElements} {totalElements === 1 ? noun : `${noun}s`}</span>
      <Pagination page={page} totalPages={totalPages} onChange={onPageChange} />
    </Card.Footer>
  );
}
