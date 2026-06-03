import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { libraryAccents } from '../../styles/theme';

interface NavItem {
  to: string;
  label: string;
  accent: keyof typeof libraryAccents;
}

const links: NavItem[] = [
  { to: '/catalogo', label: 'Catálogo', accent: 'lime' },
  { to: '/actividades', label: 'Actividades', accent: 'magenta' },
  { to: '/servicios', label: 'Servicios', accent: 'cyan' },
  { to: '/ubicaciones', label: 'Ubicaciones', accent: 'orange' },
  { to: '/prestamos', label: 'Préstamos', accent: 'yellow' },
  { to: '/contacto', label: 'Contacto', accent: 'cyan' },
];

const stripItems = [
  'Lectura pública',
  'Memoria local',
  'Cultura viva',
  'Casas de la cultura',
  'Préstamo domiciliario',
  'Actividades',
  'Patrimonio',
  'Minas · Lavalleja',
];

export function PublicNavbar() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <header className="public-nav">
        <div className="container public-nav__inner">
          <Link to="/" className="public-nav__brand" aria-label="Ir al inicio">
            <span className="public-nav__brand-mark" aria-hidden>
              <BrandGlyph />
            </span>
            <span className="public-nav__brand-text">
              <strong>Biblioteca · Casa de la Cultura</strong>
              <span>Minas · Lavalleja</span>
            </span>
          </Link>

          <button
            type="button"
            className="public-nav__menu-btn"
            aria-expanded={open}
            aria-controls="public-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? 'Cerrar' : 'Menú'}
          </button>

          <nav
            id="public-menu"
            className={`public-nav__links ${open ? 'is-open' : ''}`}
            aria-label="Navegación principal"
          >
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `public-nav__link ${isActive ? 'is-active' : ''}`
                }
                style={{ ['--link-accent' as string]: libraryAccents[link.accent] }}
              >
                {link.label}
              </NavLink>
            ))}
            <Link
              to="/prestamos"
              className="public-nav__cta"
              onClick={() => setOpen(false)}
            >
              Solicitar préstamo
            </Link>
          </nav>
        </div>
      </header>
      <div className="public-nav__strip" aria-hidden>
        <div className="public-nav__strip-track">
          {stripItems.concat(stripItems).map((item, index) => (
            <span key={`${item}-${index}`}>{item}</span>
          ))}
        </div>
      </div>
    </>
  );
}

function BrandGlyph() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="square"
      strokeLinejoin="miter"
    >
      <path d="M3 4h6v16H3z" />
      <path d="M15 4h6v16h-6z" />
      <path d="M3 4h18" />
    </svg>
  );
}
