import { statusLabel } from '../utils/formatters';

export const STATUS_VARIANT = {
  PENDING: 'warning',
  CONFIRMED: 'success',
  REJECTED: 'danger',
  CANCELLED: 'secondary',
};

export const STATUS_OPTIONS = [
  { value: '', label: 'All' },
  ...Object.keys(STATUS_VARIANT).map((status) => ({ value: status, label: statusLabel(status) })),
];
