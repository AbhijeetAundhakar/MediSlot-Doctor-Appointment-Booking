import { toLocalDate } from '../../utils/formatters';

const part = (date, options) => date.toLocaleDateString('en-IN', options);

// Teal marks your slot: a confirmed appointment that is still ahead, or the slot being picked while booking.
export default function DateTile({ isoDate, size = 'sm', claimed = false }) {
  const date = isoDate ? toLocalDate(isoDate) : null;

  return (
    <div className={`date-tile date-tile-${size}${claimed ? ' is-claimed' : ''}`}>
      <span>{date ? part(date, { weekday: size === 'lg' ? 'long' : 'short' }) : 'Date'}</span>
      <strong>{date ? date.getDate() : '–'}</strong>
      <span>{date && part(date, { month: size === 'lg' ? 'long' : 'short' })}</span>
    </div>
  );
}
