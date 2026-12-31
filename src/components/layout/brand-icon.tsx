export function BrandIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect x="6" y="6" width="52" height="52" rx="10" fill="#0f172a" />
      <rect x="2" y="2" width="52" height="52" rx="10" fill="#2563eb" stroke="#0f172a" strokeWidth="4" />
      <path
        d="M28 13L15 18.5V28.5C15 36.8 20.5 44.2 28 46.5C35.5 44.2 41 36.8 41 28.5V18.5L28 13Z"
        fill="#ffffff"
        stroke="#0f172a"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M22.5 29L26.5 33L34.5 24.5"
        stroke="#2563eb"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="42" cy="16" r="5" fill="#22d3ee" stroke="#0f172a" strokeWidth="2.5" />
    </svg>
  );
}
