export function Brand({ light = false }: { light?: boolean }) {
  return <span className={`brand ${light ? 'brand-light' : ''}`}>
    <svg viewBox="0 0 36 36" width="36" height="36" aria-hidden="true" fill="none">
      <path d="M18 3 31 8v10c0 8-7 12-13 15C12 30 5 26 5 18V8L18 3Z" stroke="currentColor" strokeWidth="2" />
      <circle cx="18" cy="17" r="6" stroke="currentColor" strokeWidth="1.5" />
      <path d="m18 17 8-8M18 11v6h6" stroke="currentColor" strokeWidth="1.5" />
    </svg>
    <span>ScamRadar<span className="brand-dot">.</span></span>
  </span>;
}
