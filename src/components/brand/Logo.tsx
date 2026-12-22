/**
 * Letreiro da loja em vetor: caixa alta geométrica dentro da moldura, com
 * "BOUTIQUE" interrompendo a linha de baixo.
 */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <svg className={`logo ${className}`} viewBox="0 0 330 96" role="img" aria-label="Cris Thomazi Boutique">
      <path className="logo__frame" d="M92 82H3V4h324v78h-89" fill="none" stroke="currentColor" strokeWidth="5" />
      <text x="165" y="59" textAnchor="middle" textLength="288" lengthAdjust="spacingAndGlyphs" fontSize="49" fontWeight="500" fill="currentColor">
        CRIS THOMAZI
      </text>
      <text x="165" y="89" textAnchor="middle" textLength="128" lengthAdjust="spacing" fontSize="20" fontWeight="600" fill="currentColor">
        BOUTIQUE
      </text>
    </svg>
  );
}
