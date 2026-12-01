export function IconBottle({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M9 2.5h6v2.2l1.6 2.4v11.2a2.7 2.7 0 0 1-2.7 2.7h-3.8A2.7 2.7 0 0 1 7.4 18.3V7.1L9 4.7V2.5z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path d="M8 13.2h8v5.1a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2v-5.1z" fill="currentColor" opacity="0.28" />
    </svg>
  );
}

export function IconNote({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M7 3.5h7.2L19 8.2V20a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 6 20V5A1.5 1.5 0 0 1 7.5 3.5H7z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path d="M14 3.8V8h4.2" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M9 12.5h6M9 16h4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function IconSearch() {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="6.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M16 16.5 20 20.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function IconDots() {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="6" cy="12" r="1.4" fill="currentColor" />
      <circle cx="12" cy="12" r="1.4" fill="currentColor" />
      <circle cx="18" cy="12" r="1.4" fill="currentColor" />
    </svg>
  );
}

export function IconBack() {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M14.5 5.5 8 12l6.5 6.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function BottleMark({ band }: { band: string }) {
  return (
    <svg className="bottle" viewBox="0 0 64 84" aria-hidden="true">
      <rect x="24" y="3" width="16" height="11" rx="4" fill="#f6efe4" stroke="#d9c6b0" strokeWidth="2" />
      <path
        d="M18 18h28l4 9v39a10 10 0 0 1-10 10H24a10 10 0 0 1-10-10V27l4-9z"
        fill="#fffdf9"
        stroke="#eadccb"
        strokeWidth="2"
      />
      <path d="M15 44h34v22a10 10 0 0 1-10 10H25a10 10 0 0 1-10-10V44z" fill={band} />
      <path d="M22 48h4.5v14H22z" fill="#fff" opacity="0.4" />
    </svg>
  );
}
