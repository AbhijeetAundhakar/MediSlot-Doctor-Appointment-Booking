import { Button } from 'react-bootstrap';
import { formatTime, WEEKDAYS } from '../../utils/formatters';

const HOUR = 60;

function toMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * HOUR + minutes;
}

// The whole week shares one time scale, from the earliest start to the latest end in full hours.
function weekScale(timings) {
  const start = Math.floor(Math.min(...timings.map((timing) => toMinutes(timing.startTime))) / HOUR) * HOUR;
  const end = Math.ceil(Math.max(...timings.map((timing) => toMinutes(timing.endTime))) / HOUR) * HOUR;
  return { start, length: end - start };
}

function hourLabel(minutes) {
  const hour = minutes / HOUR;
  return `${hour % 12 || 12} ${hour % 24 >= 12 ? 'PM' : 'AM'}`;
}

function ScaleHeader({ scale }) {
  return (
    <div className="timing-scale" aria-hidden="true">
      <div className="timing-row">
        <span>Hours</span>
        <span>
          <span>{hourLabel(scale.start)}</span>
          <span>{hourLabel(scale.start + scale.length)}</span>
        </span>
        <span />
      </div>
    </div>
  );
}

function TimingBar({ timing, scale }) {
  const start = toMinutes(timing.startTime);
  const length = toMinutes(timing.endTime) - start;
  const percent = (minutes) => `${(minutes / scale.length) * 100}%`;

  return (
    <div className="timing-track" aria-hidden="true">
      <span style={{ left: percent(start - scale.start), width: percent(length) }} />
    </div>
  );
}

function slotsText({ startTime, endTime, slotMinutes }) {
  const count = Math.floor((toMinutes(endTime) - toMinutes(startTime)) / slotMinutes);
  return `${count} ${count === 1 ? 'slot' : 'slots'} of ${slotMinutes} min`;
}

export default function WeekSchedule({ timings, editingId, onEdit, onDelete }) {
  const scale = weekScale(timings);

  return (
    <>
      <ScaleHeader scale={scale} />
      <ul className="week-schedule">
        {WEEKDAYS.map((day) => {
          const timingsOfDay = timings.filter((timing) => timing.dayOfWeek === day.value);
          return (
            <li key={day.value} className="week-day">
              <h2>{day.label}</h2>
              {timingsOfDay.length === 0 && <p>No timings</p>}
              <ul>
                {timingsOfDay.map((timing) => {
                  const name = `${day.label} ${formatTime(timing.startTime)}`;
                  return (
                    <li key={timing.id} className={`timing-row${timing.id === editingId ? ' is-editing' : ''}`}>
                      <div className="timing-hours">
                        <strong>{formatTime(timing.startTime)} – {formatTime(timing.endTime)}</strong>
                        <span>{slotsText(timing)}</span>
                      </div>
                      <TimingBar timing={timing} scale={scale} />
                      <div className="timing-actions">
                        <Button variant="quiet" aria-label={`Edit ${name}`} onClick={() => onEdit(timing)}>Edit</Button>
                        <Button variant="quiet" className="btn-cancel" aria-label={`Delete ${name}`} onClick={() => onDelete(timing)}>
                          Delete
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </ul>
    </>
  );
}
