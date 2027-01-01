export const WEEKDAYS = [
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
  { value: 7, label: 'Sunday' },
];

export function weekdayName(dayOfWeek) {
  return WEEKDAYS.find((day) => day.value === Number(dayOfWeek))?.label ?? '';
}

export function formatTime(value) {
  if (!value) return '';
  const [hourText, minuteText] = value.split(':');
  const hour = Number(hourText);
  const minute = minuteText ?? '00';
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${minute} ${suffix}`;
}

export function formatDate(isoDate) {
  if (!isoDate) return '';
  return toLocalDate(isoDate).toLocaleDateString('en-IN', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
  });
}

export function formatLongDate(isoDate) {
  return toLocalDate(isoDate).toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
}

export function formatMonth(isoDate) {
  return toLocalDate(isoDate).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

export function toLocalDate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function statusLabel(status) {
  return status.charAt(0) + status.slice(1).toLowerCase();
}

export function initials(name) {
  const parts = (name || '').split(' ').filter((part) => part && !/^dr\.?$/i.test(part));
  return parts.slice(0, 2).map((part) => part[0].toUpperCase()).join('') || '?';
}

export function formatExperience(years) {
  if (years == null) return 'Experience not listed';
  return `${years} ${years === 1 ? 'year' : 'years'} experience`;
}
