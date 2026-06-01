import { Badge } from '@fluentui/react-components';
import { CheckmarkCircleRegular, DismissCircleRegular } from '@fluentui/react-icons';
import type { CopyStatus, LoanStatus, ReaderStatus, ReservationStatus } from '../../types';

type Status = CopyStatus | LoanStatus | ReservationStatus | ReaderStatus | 'proximo' | 'finalizado' | 'disponible' | 'no_disponible';

const labels: Record<string, string> = {
  disponible: 'Disponible',
  no_disponible: 'No disponible',
  prestado: 'Prestado',
  reservado: 'Reservado',
  consulta_sala: 'Consulta en sala',
  reparacion: 'En reparación',
  perdido: 'Perdido',
  baja: 'Dado de baja',
  solicitado: 'Solicitado',
  aprobado: 'Aprobado',
  retirada: 'Retirado',
  retirado: 'Retirado',
  devuelto: 'Devuelto',
  vencido: 'Vencido',
  cancelado: 'Cancelado',
  rechazado: 'Rechazado',
  pendiente: 'Pendiente',
  aprobada: 'Aprobada',
  cancelada: 'Cancelada',
  vencida: 'Vencida',
  activo: 'Activo',
  suspendido: 'Suspendido',
  bloqueado: 'Bloqueado',
  proximo: 'Próximo',
  finalizado: 'Finalizado',
};

export function AvailabilityBadge({ status }: { status: Status }) {
  const positive = ['disponible', 'devuelto', 'activo', 'aprobado', 'aprobada', 'proximo'].includes(status);
  const danger = ['perdido', 'baja', 'vencido', 'vencida', 'bloqueado', 'rechazado'].includes(status);
  return (
    <Badge
      appearance="tint"
      color={positive ? 'success' : danger ? 'danger' : 'warning'}
      icon={positive ? <CheckmarkCircleRegular /> : <DismissCircleRegular />}
    >
      {labels[status] ?? status}
    </Badge>
  );
}