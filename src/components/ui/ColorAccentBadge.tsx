import type { CSSProperties, ReactNode } from 'react';
import { libraryAccents } from '../../styles/theme';

type Accent = keyof typeof libraryAccents;

interface ColorAccentBadgeProps {
  accent?: Accent | string;
  children?: ReactNode;
  variant?: 'square' | 'inline';
  title?: string;
  style?: CSSProperties;
}

const accentVar = (accent?: Accent | string) => {
  if (!accent) return libraryAccents.lime;
  if (accent in libraryAccents) {
    return libraryAccents[accent as Accent];
  }
  return accent;
};

/**
 * Pequeño cuadrado de color que ancla visualmente un componente.
 * Inspirado en la imagen de referencia: cada elemento de la
 * interfaz tiene un acento cromático discreto que aporta
 * personalidad y rompe la monotonía del fondo oscuro.
 */
export function ColorAccentBadge({
  accent,
  variant = 'square',
  title,
  style,
}: ColorAccentBadgeProps) {
  const color = accentVar(accent);
  if (variant === 'inline') {
    return (
      <span
        title={title}
        className="color-accent color-accent--lg"
        style={{ background: color, ...style }}
        aria-hidden
      />
    );
  }
  return (
    <span
      title={title}
      className="color-accent"
      style={{ background: color, ...style }}
      aria-hidden
    />
  );
}
