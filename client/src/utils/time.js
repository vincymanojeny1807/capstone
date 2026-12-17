// Date/time helpers and the reminder logic (Due Now / Upcoming / Missed).

// A dose counts as "Due now" for this many minutes after its scheduled time.
// After that, if it is still not marked as taken, it becomes "Missed".
export const GRACE_MINUTES = 30;

const pad = (n) => String(n).padStart(2, '0');

export const dateToStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayStr = (now = new Date()) => dateToStr(now);

export const parseDay = (str) => {
  const [y, m, d] = str.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (str, n) => {
  const d = parseDay(str);
  d.setDate(d.getDate() + n);
  return dateToStr(d);
};

export const dayOf = (med) => String(med.date).slice(0, 10);

export const toMinutes = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

export const formatTimeParts = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return { main: `${h % 12 || 12}:${pad(m)}`, ampm: h >= 12 ? 'PM' : 'AM' };
};

export const formatTime = (hhmm) => {
  const p = formatTimeParts(hhmm);
  return `${p.main} ${p.ampm}`;
};

export const formatDayLong = (str) =>
  parseDay(str).toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' });

export const formatDayShort = (str) =>
  parseDay(str).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' });

export const relativeDayLabel = (str, today = todayStr()) => {
  if (str === today) return 'Today';
  if (str === addDays(today, 1)) return 'Tomorrow';
  if (str === addDays(today, -1)) return 'Yesterday';
  return formatDayLong(str);
};

// Returns "taken" | "due" | "upcoming" | "missed"
export function getReminderStatus(med, now = new Date()) {
  if (med.status === 'Taken') return 'taken';
  const day = dayOf(med);
  const today = todayStr(now);
  if (day < today) return 'missed';
  if (day > today) return 'upcoming';
  const diff = now.getHours() * 60 + now.getMinutes() - toMinutes(med.time);
  if (diff < 0) return 'upcoming';
  if (diff <= GRACE_MINUTES) return 'due';
  return 'missed';
}

export const STATUS_LABEL = { taken: 'Taken', due: 'Due now', upcoming: 'Upcoming', missed: 'Missed' };

// "in 1h 20m" / "in 12 min"
export function countdownLabel(med, now = new Date()) {
  const mins = toMinutes(med.time) - (now.getHours() * 60 + now.getMinutes());
  if (mins <= 0) return 'Due now';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `in ${m} min`;
  return m === 0 ? `in ${h}h` : `in ${h}h ${m}m`;
}

export function periodOf(hhmm) {
  const h = Number(hhmm.slice(0, 2));
  if (h < 12) return 'Morning';
  if (h < 17) return 'Afternoon';
  if (h < 21) return 'Evening';
  return 'Night';
}

export function greeting(now = new Date()) {
  const h = now.getHours();
  if (h < 5) return 'Still up';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}
