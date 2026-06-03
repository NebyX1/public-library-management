import { useQuery } from '@tanstack/react-query';
import { DataTable } from '../../components/admin/DataTable';
import { AvailabilityBadge } from '../../components/ui/AvailabilityBadge';
import { LoadingState } from '../../components/ui/LoadingState';
import { adminUserService } from '../../services/adminService';

export function AdminSettingsPage() {
  const usersQuery = useQuery({ queryKey: ['admin-users'], queryFn: adminUserService.list });
  return (
    <>
      <header className="admin-page-header">
        <div>
          <span className="section-heading__kicker" style={{ color: 'var(--accent-cyan)' }}>
            Sistema
          </span>
          <h1 style={{ marginTop: 4 }}>Configuración</h1>
          <p>Funcionarios, variables operativas y preparación para crecimiento institucional.</p>
        </div>
      </header>
      <section className="card" style={{ border: '1px solid var(--bk-hairline)', background: 'var(--bk-surface)' }}>
        <h2 style={{ fontSize: 22, marginBottom: 12 }}>Funcionarios y administradores</h2>
        {usersQuery.isLoading ? <LoadingState /> : <DataTable items={usersQuery.data ?? []} getRowKey={(user) => user.id} columns={[
          { key: 'name', header: 'Nombre', render: (user) => user.name },
          { key: 'email', header: 'Email', render: (user) => user.email },
          { key: 'role', header: 'Rol', render: (user) => <span className="badge badge--soft">{user.role}</span> },
          { key: 'status', header: 'Estado', render: (user) => <AvailabilityBadge status={user.is_active ? 'activo' : 'bloqueado'} /> },
        ]} />}
      </section>
      <section className="card" style={{ marginTop: 24, border: '1px solid var(--bk-hairline)', background: 'var(--bk-surface)' }}>
        <h2 style={{ fontSize: 22 }}>Variables recomendadas</h2>
        <p style={{ color: 'var(--bk-text-2)', marginTop: 12, maxWidth: '64ch', lineHeight: 1.6 }}>
          Configurá coordenadas, URL de API, CORS, MariaDB, Redis y correo desde los archivos `.env`.
          Las coordenadas de la Casa de la Cultura quedan editables para evitar fijar datos
          geográficos incorrectos.
        </p>
      </section>
    </>
  );
}