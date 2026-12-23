export function getTodayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getOffsetISO(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatDueLabel(dateStr) {
  if (!dateStr) return '';
  const today = getTodayISO();
  const tomorrow = getOffsetISO(1);
  if (dateStr === today) return 'Today';
  if (dateStr === tomorrow) return 'Tomorrow';
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function isOverdue(dateStr, completed) {
  if (!dateStr || completed) return false;
  return dateStr < getTodayISO();
}

export function createStarterTasks() {
  return [];
}

export function getNextRecurringDate(dateStr, repeat) {
  if (!repeat || repeat === 'none') return '';
  const baseStr = dateStr && /^\d{4}-\d{2}-\d{2}$/.test(dateStr) ? dateStr : getTodayISO();
  const [y, m, d] = baseStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const todayStr = getTodayISO();

  const stepOnce = () => {
    if (repeat === 'daily') {
      dt.setDate(dt.getDate() + 1);
    } else if (repeat === 'weekdays') {
      do {
        dt.setDate(dt.getDate() + 1);
      } while (dt.getDay() === 0 || dt.getDay() === 6);
    } else if (repeat === 'weekly') {
      dt.setDate(dt.getDate() + 7);
    } else if (repeat === 'monthly') {
      dt.setMonth(dt.getMonth() + 1);
    }
  };

  stepOnce();
  // Ensure next occurrence is at least tomorrow if original was in the past
  while (`${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}` <= todayStr) {
    stepOnce();
  }

  const ny = dt.getFullYear();
  const nm = String(dt.getMonth() + 1).padStart(2, '0');
  const nd = String(dt.getDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
}

export function parseVoiceTaskText(raw) {
  const text = String(raw || '').trim();
  if (!text) return { title: '', dueDate: getTodayISO() };

  let dueDate = getTodayISO();
  let cleaned = text;

  if (/\btomorrow\b/i.test(cleaned)) {
    dueDate = getOffsetISO(1);
    cleaned = cleaned.replace(/\b(for|on|by)?\s*tomorrow\b/gi, '');
  } else if (/\bnext week\b/i.test(cleaned)) {
    dueDate = getOffsetISO(7);
    cleaned = cleaned.replace(/\b(for|on|by)?\s*next week\b/gi, '');
  } else if (/\btoday\b/i.test(cleaned)) {
    dueDate = getTodayISO();
    cleaned = cleaned.replace(/\b(for|on|by)?\s*today\b/gi, '');
  }

  cleaned = cleaned.replace(/\s+/g, ' ').trim();
  return { title: cleaned || text, dueDate };
}
