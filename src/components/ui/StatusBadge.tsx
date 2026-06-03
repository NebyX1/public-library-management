import type { CopyStatus, LoanStatus, ReaderStatus, ReservationStatus } from '../../types';

type Status =
  | CopyStatus
  | LoanStatus
  | ReservationStatus
  | ReaderStatus
  | 'proximo'
  | 'finalizado'
  | 'disponible'
  | 'no_disponible';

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

const toneClass: Record<string, string> = {
  disponible: 'badge--success',
  devuelto: 'badge--success',
  activo: 'badge--success',
  aprobado: 'badge--success',
  aprobada: 'badge--success',
  proximo: 'badge--lime',
  reservado: 'badge--magenta',
  reservado_pendiente: 'badge--magenta',
  pendiente: 'badge--magenta',
  solicitado: 'badge--info',
  consulta_sala: 'badge--info',
  reparacion: 'badge--warning',
  suspendido: 'badge--warning',
  retirado: 'badge--info',
  prestamo: 'badge--orange',
  prestado: 'badge--orange',
  cancelado: 'badge--warning',
  cancelada: 'badge--warning',
  rechazado: 'badge--warning',
  finalizado: 'badge--warning',
  vencido: 'badge--danger',
  vencida: 'badge--danger',
  bloqueado: 'badge--danger',
  perdido: 'badge--danger',
  baja: 'badge--danger',
  no_disponible: 'badge--danger',
};

export function StatusBadge({ status }: { status: Status }) {
  const label = labels[status] ?? status;
  const tone = toneClass[status] ?? '';
  return <span className={`badge ${tone}`}>{label}</span>;
}
