import { useNavigate } from 'react-router-dom';
import { Avatar, Button, Text } from '@fluentui/react-components';
import { SignOutRegular } from '@fluentui/react-icons';
import { useAuthStore } from '../../store/authStore';
import { queryClient } from '../../api/queryClient';

export function AdminHeader() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();
  const handleLogout = () => {
    logout();
    queryClient.clear();
    navigate('/login');
  };
  return (
    <header className="admin-header">
      <div>
        <Text weight="semibold">Casa de la Cultura de Minas</Text>
        <Text block size={200} style={{ color: '#66706c' }}>Gestión bibliotecaria pública</Text>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Avatar name={user?.name ?? 'Funcionario'} color="brand" />
        <div style={{ minWidth: 0 }}><Text weight="semibold" block>{user?.name ?? 'Funcionario'}</Text><Text size={200} style={{ color: '#66706c' }}>{user?.email}</Text></div>
        <Button icon={<SignOutRegular />} appearance="secondary" onClick={handleLogout}>Salir</Button>
      </div>
    </header>
  );
}