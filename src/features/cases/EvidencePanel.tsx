import type { InitialAnalysis } from '../../api/case-types';

export function EvidencePanel({ analysis }: { analysis: InitialAnalysis | null }) {
  if (!analysis) return null;
  return <section className="panel" aria-labelledby="evidence-title">
    <h2 id="evidence-title">Reglas y evidencias</h2>
    <p>Las señales requieren contexto y no prueban fraude de forma aislada.</p>
    <p className="field-hint">Umbrales del servicio: medio desde {analysis.thresholds.mediumFrom}; alto desde {analysis.thresholds.highFrom}.</p>
    {!analysis.evidence.length && <p>No hay evidencias activadas en este análisis.</p>}
    <ul className="card-list">{analysis.activatedRules.map((rule) => <li key={rule.id}>
      <h3>{rule.id} · versión {rule.version}</h3><p>Peso: {rule.weight}</p>
      <p className="field-hint">Evidencias: {rule.evidenceIds.join(', ') || 'Sin referencias'}</p>
    </li>)}</ul>
    <ul className="card-list">{analysis.evidence.map((item) => <li key={item.id}>
      <h3>{item.description}</h3><p className="field-hint">{item.id} · regla {item.ruleId}</p>
      {item.excerpt && <blockquote className="untrusted-copy">{item.excerpt}</blockquote>}
    </li>)}</ul>
  </section>;
}
