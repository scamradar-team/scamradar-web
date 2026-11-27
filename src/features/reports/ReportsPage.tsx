import { PageHeading } from '../../components/Journey';
import { NewReportForm } from './NewReportForm';

export { AdminReportsPage } from './AdminReportsPage';
export { ReportDetailPage } from './ReportDetail';
export function NewReportPage() {
  return <section className="journey-page">
    <PageHeading eyebrow="REPORTES / NUEVO" title="Reporta un dominio"
      description="Comparte lo que observaste. El reporte no determina por sí solo si un dominio es seguro." />
    <NewReportForm />
  </section>;
}
