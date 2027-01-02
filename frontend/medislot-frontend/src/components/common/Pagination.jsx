import { Pagination as BsPagination } from 'react-bootstrap';

export default function Pagination({ page, totalPages, onChange }) {
  if (!totalPages || totalPages <= 1) return null;

  const items = Array.from({ length: totalPages }, (_, index) => (
    <BsPagination.Item key={index} active={index === page} onClick={() => onChange(index)}>
      {index + 1}
    </BsPagination.Item>
  ));

  return (
    <BsPagination className="mb-0 flex-wrap">
      <BsPagination.Prev disabled={page <= 0} onClick={() => onChange(page - 1)} />
      {items}
      <BsPagination.Next disabled={page >= totalPages - 1} onClick={() => onChange(page + 1)} />
    </BsPagination>
  );
}
