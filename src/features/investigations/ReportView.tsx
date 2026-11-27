import type { InvestigationReport } from '../../api/investigation-types';
import type { ReactNode } from 'react';

export function ReportView({ report }: { report: InvestigationReport }) {
  return <div className="investigation-report">
    <section className="section" aria-labelledby="report-summary">
      <h3 id="report-summary">Resumen</h3><p>{report.summary}</p>
    </section>
    <ReportList title="Evidencia consultada" items={report.evidence.map((item) => (
      <li key={`${item.source}:${item.evidenceId}`}>
        <strong>{item.source}</strong><span> · {item.evidenceId}</span>
        <p>{item.description}</p>
      </li>
    ))} />
    <ReportList title="Contradicciones" items={report.contradictions.map((item, index) => (
      <li key={`${index}:${item}`}>{item}</li>
    ))} />
    <ReportList title="Información faltante" items={report.missingInformation.map((item, index) => (
      <li key={`${index}:${item}`}>{item}</li>
    ))} />
    <ReportList title="Comprobaciones recomendadas" items={report.recommendedChecks.map((item, index) => (
      <li key={`${index}:${item}`}>{item}</li>
    ))} />
  </div>;
}

function ReportList({ title, items }: { title: string; items: ReactNode[] }) {
  return <section className="section" aria-label={title}>
    <h3>{title}</h3>
    {items.length ? <ul className="card-list">{items}</ul> : <p>Sin información registrada.</p>}
  </section>;
}
