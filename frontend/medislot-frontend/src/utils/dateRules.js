function toIsoDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function todayIso() {
  return toIsoDate(new Date());
}

export function maxBookDateIso(daysAhead = 30) {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  return toIsoDate(date);
}

export function nextDaysIso(count) {
  return Array.from({ length: count }, (_, index) => maxBookDateIso(index));
}

export function daysFromToday(isoDate) {
  const dayInMs = 24 * 60 * 60 * 1000;
  return Math.round((new Date(`${isoDate}T00:00`) - new Date(`${todayIso()}T00:00`)) / dayInMs);
}

export function isPastSlot(isoDate, startTime) {
  return new Date(`${isoDate}T${startTime}`) < new Date();
}
