import { useLocation, useNavigate } from 'react-router-dom';
import { Avatar, Button } from '@fluentui/react-components';
import { SignOutRegular } from '@fluentui/react-icons';
import { useAuthStore } from '../../store/authStore';
import { queryClient } from '../../api/queryClient';
import { institutionalContact } from '../../lib/config';

const sectionTitle: Record<string, { title: string; kicker: string }> = {
  '/admin/dashboard': { title: 'Dashboard', kicker: 'Resumen general' },
  '/admin/libros': { title: 'Libros', kicker: 'Catálogo bibliográfico' },
  '/admin/ejemplares': { title: 'Ejemplares', kicker: 'Inventario físico' },
  '/admin/ubicaciones': { title: 'Ubicaciones', kicker: 'Sedes y sectores' },
  '/admin/lectores': { title: 'Lectores', kicker: 'Personas registradas' },
  '/admin/prestamos': { title: 'Préstamos', kicker: 'Circulación' },
  '/admin/reservas': { title: 'Reservas', kicker: 'Lista de espera' },
  '/admin/actividades': { title: 'Actividades', kicker: 'Agenda cultural' },
  '/admin/configuracion': { title: 'Configuración', kicker: 'Parámetros del sistema' },
};

export function AdminHeader() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    queryClient.clear();
    navigate('/login');
  };

  const current = sectionTitle[location.pathname] ?? { title: 'Panel', kicker: 'Biblioteca' };

  return (
    <header className="admin-header">
      <div className="admin-header__title">
        <span>{institutionalContact.libraryName}</span>
        <strong>{current.title} · {current.kicker}</strong>
      </div>
      <div className="admin-header__user">
        <div className="admin-header__user-info">
          <strong>{user?.name ?? 'Funcionario'}</strong>
          <span>{user?.email ?? '—'}</span>
        </div>
        <Avatar name={user?.name ?? 'Funcionario'} color="brand" />
        <Button
          icon={<SignOutRegular />}
          appearance="subtle"
          onClick={handleLogout}
          style={{ borderRadius: 0, border: '1px solid var(--bk-hairline-strong)', marginLeft: 4 }}
        >
          Salir
        </Button>
      </div>
    </header>
  );
}
