import { initials } from '../../utils/formatters';

export default function Avatar({ name, size }) {
  return (
    <div
      className={`avatar ${size === 'lg' ? 'avatar-lg' : ''} accent-chip rounded-circle d-flex align-items-center justify-content-center fw-semibold`}
      aria-hidden="true"
    >
      {initials(name)}
    </div>
  );
}
