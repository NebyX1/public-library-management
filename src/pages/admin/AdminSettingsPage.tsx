import { useQuery } from '@tanstack/react-query';
import { DataTable } from '../../components/admin/DataTable';
import { AvailabilityBadge } from '../../components/ui/AvailabilityBadge';
import { LoadingState } from '../../components/ui/LoadingState';
import { adminUserService } from '../../services/adminService';

export function AdminSettingsPage() {
  const usersQuery = useQuery({ queryKey: ['admin-users'], queryFn: adminUserService.list });
  return (
    <>
      <div className="admin-page-header"><div><h1>Configuración</h1><p>Funcionarios, variables operativas y preparación para crecimiento institucional.</p></div></div>
      <section className="panel-card">
        <h2 style={{ marginBottom: 12 }}>Funcionarios y administradores</h2>
        {usersQuery.isLoading ? <LoadingState /> : <DataTable items={usersQuery.data ?? []} getRowKey={(user) => user.id} columns={[
          { key: 'name', header: 'Nombre', render: (user) => user.name },
          { key: 'email', header: 'Email', render: (user) => user.email },
          { key: 'role', header: 'Rol', render: (user) => user.role },
          { key: 'status', header: 'Estado', render: (user) => <AvailabilityBadge status={user.is_active ? 'activo' : 'bloqueado'} /> },
        ]} />}
      </section>
      <section className="panel-card" style={{ marginTop: 24 }}>
        <h2>Variables recomendadas</h2>
        <p>Configurá coordenadas, URL de API, CORS, MariaDB, Redis y correo desde los archivos `.env`. Las coordenadas de la Casa de la Cultura quedan editables para evitar fijar datos geográficos incorrectos.</p>
      </section>
    </>
  );
}