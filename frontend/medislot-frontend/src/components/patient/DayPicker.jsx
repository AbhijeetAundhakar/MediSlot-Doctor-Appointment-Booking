import { nextDaysIso } from '../../utils/dateRules';
import { formatDate, toLocalDate } from '../../utils/formatters';

const DAYS_SHOWN = 7;

export default function DayPicker({ selected, onSelect }) {
  return (
    <div className="day-grid">
      {nextDaysIso(DAYS_SHOWN).map((iso) => {
        const day = toLocalDate(iso);
        return (
          <button
            key={iso}
            type="button"
            className="choice choice-day"
            aria-pressed={iso === selected}
            aria-label={formatDate(iso)}
            onClick={() => onSelect(iso)}
          >
            <span>{day.toLocaleDateString('en-IN', { weekday: 'short' })}</span>
            <strong>{day.getDate()}</strong>
            <span>{day.toLocaleDateString('en-IN', { month: 'short' })}</span>
          </button>
        );
      })}
    </div>
  );
}
