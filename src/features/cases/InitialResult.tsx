import type { InitialAnalysis } from '../../api/case-types';

export function InitialResult({ analysis }: { analysis: InitialAnalysis | null }) {
  if (!analysis) return <section className="initial-result" aria-labelledby="result-title">
    <h2 id="result-title">Resultado todavía no disponible</h2>
    <p>Puedes volver a consultar este caso para comprobar si el análisis está listo.</p>
  </section>;
  const bands = { LOW: 'Señales bajas', MEDIUM: 'Señales medias', HIGH: 'Señales altas' };
  return <section className="initial-result" aria-labelledby="result-title">
    <span className="eyebrow">RESULTADO INICIAL</span>
    <h2 id="result-title">Una orientación para decidir.</h2>
    <div className="score-line"><p><strong>{analysis.score}</strong><span> / 100</span></p>
      <span className={`risk-band risk-${analysis.band.toLowerCase()}`}>{bands[analysis.band]}</span></div>
    <p className="result-caution">{analysis.score === 0
      ? 'No se detectaron señales con las reglas actuales. Esto no garantiza que la oferta sea segura.'
      : 'Se detectaron señales en el texto. Este puntaje no es una probabilidad de estafa ni una prueba de fraude.'}</p>
    {analysis.activatedRules.length > 0 && <ul className="rule-list">
      {analysis.activatedRules.map((rule) => <li key={rule.id}>{rule.description}</li>)}
    </ul>}
    <p className="result-version">Versión de reglas: {analysis.rulesVersion}</p>
  </section>;
}
