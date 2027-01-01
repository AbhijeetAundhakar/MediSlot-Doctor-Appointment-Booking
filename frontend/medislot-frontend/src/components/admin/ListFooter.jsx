import Pagination from '../common/Pagination';

export default function ListFooter({ data, noun, onPageChange }) {
  const { page, totalPages, totalElements } = data;

  return (
    <div className="list-footer">
      <span>{totalElements} {totalElements === 1 ? noun : `${noun}s`}</span>
      <Pagination page={page} totalPages={totalPages} onChange={onPageChange} />
    </div>
  );
}
