export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="tm-wordmark">
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <rect width="36" height="36" rx="10" fill="#ff7942" />
        <path fill="#172225" d="M6 9h24l-3.5 5H18v15h-5V14H6zM20.5 16.5H26l-5.5 9z" />
      </svg>
      {!compact && <span>TenderMate</span>}
    </span>
  );
}
