import type { ReportStatus } from '../../api/report-types';

const labels: Record<ReportStatus, string> = {
  PENDING: 'Pendiente · sin verificar', VALIDATED: 'Revisión administrativa: validado',
  DISCARDED: 'Revisión administrativa: descartado',
};
export function ReportStatusBadge({ status }: { status: ReportStatus }) {
  return <span className={`badge badge-${status.toLowerCase()}`}>{labels[status]}</span>;
}
export function ReportDate({ value }: { value: string }) {
  const date = new Date(value);
  return <time dateTime={value}>{Number.isNaN(date.getTime()) ? 'Fecha no disponible' :
    new Intl.DateTimeFormat('es-CL', { dateStyle: 'medium', timeStyle: 'short' }).format(date)}</time>;
}
