import { StatusBadge } from './StatusBadge';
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

/**
 * Mantiene la API previa (AvailabilityBadge) pero delega en el
 * StatusBadge del nuevo sistema visual.
 */
export function AvailabilityBadge({ status }: { status: Status }) {
  return <StatusBadge status={status} />;
}
