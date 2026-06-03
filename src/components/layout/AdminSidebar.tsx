import { NavLink } from 'react-router-dom';
import { BookRegular } from '@fluentui/react-icons';
import { libraryAccents } from '../../styles/theme';

interface NavLinkDef {
  to: string;
  label: string;
  accent: keyof typeof libraryAccents;
}

const sections: { title: string; links: NavLinkDef[] }[] = [
  {
    title: 'Resumen',
    links: [{ to: '/admin/dashboard', label: 'Dashboard', accent: 'lime' }],
  },
  {
    title: 'Catálogo',
    links: [
      { to: '/admin/libros', label: 'Libros', accent: 'lime' },
      { to: '/admin/ejemplares', label: 'Ejemplares', accent: 'cyan' },
      { to: '/admin/ubicaciones', label: 'Ubicaciones', accent: 'orange' },
    ],
  },
  {
    title: 'Personas',
    links: [
      { to: '/admin/lectores', label: 'Lectores', accent: 'cyan' },
    ],
  },
  {
    title: 'Circulación',
    links: [
      { to: '/admin/prestamos', label: 'Préstamos', accent: 'magenta' },
      { to: '/admin/reservas', label: 'Reservas', accent: 'yellow' },
    ],
  },
  {
    title: 'Cultura',
    links: [
      { to: '/admin/actividades', label: 'Actividades', accent: 'magenta' },
    ],
  },
  {
    title: 'Sistema',
    links: [
      { to: '/admin/configuracion', label: 'Configuración', accent: 'cyan' },
    ],
  },
];

export function AdminSidebar() {
  return (
    <aside className="admin-sidebar">
      <NavLink to="/admin/dashboard" className="admin-sidebar__brand" aria-label="Ir al dashboard">
        <span className="admin-sidebar__brand-mark" aria-hidden>
          <BookRegular fontSize={20} />
        </span>
        <span className="admin-sidebar__brand-text">
          <strong>Biblioteca · Minas</strong>
          <span>Panel funcionario</span>
        </span>
      </NavLink>

      <nav aria-label="Navegación administrativa">
        {sections.map((section) => (
          <div key={section.title} style={{ display: 'contents' }}>
            <span className="admin-sidebar__section">{section.title}</span>
            <ul className="admin-sidebar__nav">
              {section.links.map((link) => (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    className={({ isActive }) =>
                      `admin-sidebar__link ${isActive ? 'is-active' : ''}`
                    }
                    style={{ ['--link-accent' as string]: libraryAccents[link.accent] }}
                  >
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="admin-sidebar__footer">
        v1.0 · Plataforma cultural
      </div>
    </aside>
  );
}
