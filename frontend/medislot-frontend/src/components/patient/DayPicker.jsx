import { Button } from 'react-bootstrap';
import { nextDaysIso } from '../../utils/dateRules';
import { formatDate, toLocalDate } from '../../utils/formatters';

const DAYS_SHOWN = 7;

export default function DayPicker({ selected, onSelect }) {
  return (
    <div className="day-grid pb-1 mb-3">
      {nextDaysIso(DAYS_SHOWN).map((iso) => {
        const day = toLocalDate(iso);
        return (
          <Button
            key={iso}
            type="button"
            className="px-1"
            variant={iso === selected ? 'primary' : 'outline-primary'}
            aria-pressed={iso === selected}
            aria-label={formatDate(iso)}
            onClick={() => onSelect(iso)}
          >
            <span className="d-block small">{day.toLocaleDateString('en-IN', { weekday: 'short' })}</span>
            <span className="d-block fs-5 fw-semibold lh-sm">{day.getDate()}</span>
          </Button>
        );
      })}
    </div>
  );
}
