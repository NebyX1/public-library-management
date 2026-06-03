import {
  webDarkTheme,
  webLightTheme,
  type BrandVariants,
  createDarkTheme,
  createLightTheme,
} from '@fluentui/react-components';

/**
 * Sistema visual — Biblioteca Casa de la Cultura de Minas
 *
 * Identidad: nocturna, editorial, art-decó + cine independiente.
 * Brand principal: lima eléctrico como ancla cromática.
 *
 * La escala 10–160 sigue el estándar Fluent UI (oscuro→claro).
 */
const libraryBrand: BrandVariants = {
  10: '#0c1404',
  20: '#152408',
  30: '#1c330a',
  40: '#284d10',
  50: '#346818',
  60: '#428421',
  70: '#509f2c',
  80: '#5fb835',
  90: '#75cf49',
  100: '#8de05e',
  110: '#a6ee76',
  120: '#bdf691',
  130: '#cfffac',
  140: '#dcffc4',
  150: '#e8ffd6',
  160: '#f7ffef',
};

/**
 * Tema claro: fallback. El sitio apunta a dark editorial por defecto.
 */
export const idlLightTheme = createLightTheme(libraryBrand);
export const idlDarkTheme = createDarkTheme(libraryBrand);

export { webLightTheme, webDarkTheme };

/**
 * Acentos cromáticos del sistema visual. Se consumen tanto desde
 * CSS (via tokens.css) como desde JSX cuando hace falta setear
 * variables inline.
 */
export const libraryAccents = {
  lime: '#c6ff3d',
  cyan: '#00e0ff',
  orange: '#ff6b1a',
  magenta: '#ff2e8a',
  yellow: '#ffd60a',
  ink: '#0a0a0b',
  coal: '#111114',
  surface: '#131316',
  surfaceRaised: '#1a1a1f',
  hairline: 'rgba(255, 255, 255, 0.08)',
  hairlineStrong: 'rgba(255, 255, 255, 0.18)',
  textPrimary: '#f4f4f5',
  textSecondary: '#b5b5bd',
  textMuted: '#7a7a82',
} as const;

export type LibraryAccent = keyof typeof libraryAccents;

/**
 * Paleta de colores cíclica para cards, badges y acentos.
 * Mantiene consistencia cromática sin saturar visualmente.
 */
export const accentCycle = [
  libraryAccents.lime,
  libraryAccents.cyan,
  libraryAccents.magenta,
  libraryAccents.orange,
  libraryAccents.yellow,
] as const;

export const navAccentByKey: Record<string, string> = {
  catalogo: libraryAccents.lime,
  actividades: libraryAccents.magenta,
  servicios: libraryAccents.cyan,
  ubicaciones: libraryAccents.orange,
  prestamos: libraryAccents.yellow,
  contacto: libraryAccents.cyan,
};

export const statAccentByKey: Record<string, string> = {
  total_books: libraryAccents.lime,
  total_copies: libraryAccents.cyan,
  available_copies: libraryAccents.lime,
  loaned_copies: libraryAccents.orange,
  pending_reservations: libraryAccents.magenta,
  overdue_loans: libraryAccents.orange,
  upcoming_events: libraryAccents.magenta,
  readers: libraryAccents.cyan,
};
