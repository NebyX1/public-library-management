export function formatDate(value?: string | null) {
  if (!value) return 'Sin fecha';
  return new Intl.DateTimeFormat('es-UY', { day: '2-digit', month: 'long', year: 'numeric' }).format(new Date(value));
}

export function formatShortDate(value?: string | null) {
  if (!value) return '-';
  return new Intl.DateTimeFormat('es-UY', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(value));
}

export function formatTime(value?: string | null) {
  if (!value) return '';
  return value.slice(0, 5);
}

export function compactText(value?: string | null, fallback = '-') {
  return value && value.trim() ? value : fallback;
}