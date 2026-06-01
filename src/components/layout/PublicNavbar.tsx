import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Button } from '@fluentui/react-components';
import { BookRegular, DismissRegular, SearchRegular } from '@fluentui/react-icons';

const links = [
  { to: '/catalogo', label: 'Catálogo' },
  { to: '/actividades', label: 'Actividades' },
  { to: '/servicios', label: 'Servicios' },
  { to: '/ubicaciones', label: 'Ubicaciones' },
  { to: '/prestamos', label: 'Préstamos' },
  { to: '/contacto', label: 'Contacto' },
];

export function PublicNavbar() {
  const [open, setOpen] = useState(false);
  return (
    <header className="public-nav">
      <div className="container public-nav__inner">
        <NavLink to="/" className="brand-mark" aria-label="Ir al inicio">
          <span className="brand-mark__icon"><BookRegular /></span>
          <span>
            <strong>Biblioteca Casa de la Cultura de Minas</strong>
            <span>Intendencia Departamental de Lavalleja</span>
          </span>
        </NavLink>
        <Button
          className="mobile-menu-button"
          appearance="subtle"
          icon={open ? <DismissRegular /> : <SearchRegular />}
          aria-expanded={open}
          aria-controls="public-menu"
          onClick={() => setOpen((value) => !value)}
        >
          Menú
        </Button>
        <nav id="public-menu" className={`public-nav__links ${open ? 'is-open' : ''}`} aria-label="Navegación principal">
          {links.map((link) => <NavLink key={link.to} to={link.to} onClick={() => setOpen(false)}>{link.label}</NavLink>)}
          <Button as="a" href="/prestamos" appearance="primary">Solicitar préstamo</Button>
        </nav>
      </div>
    </header>
  );
}