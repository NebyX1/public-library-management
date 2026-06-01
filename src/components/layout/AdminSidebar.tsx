import { NavLink } from 'react-router-dom';
import { BookRegular } from '@fluentui/react-icons';

const links = [
  ['/admin/dashboard', 'Dashboard'],
  ['/admin/libros', 'Libros'],
  ['/admin/ejemplares', 'Ejemplares'],
  ['/admin/ubicaciones', 'Ubicaciones'],
  ['/admin/lectores', 'Lectores'],
  ['/admin/prestamos', 'Préstamos'],
  ['/admin/reservas', 'Reservas'],
  ['/admin/actividades', 'Actividades'],
  ['/admin/configuracion', 'Configuración'],
];

export function AdminSidebar() {
  return (
    <aside className="admin-sidebar">
      <div className="brand-mark">
        <span className="brand-mark__icon" style={{ background: '#f4d8a7', color: '#173f36' }}><BookRegular /></span>
        <span><strong style={{ color: '#fff8e9' }}>Biblioteca Minas</strong><span>Panel funcionario</span></span>
      </div>
      <nav aria-label="Navegación administrativa">
        {links.map(([to, label]) => <NavLink key={to} to={to}>{label}</NavLink>)}
      </nav>
    </aside>
  );
}