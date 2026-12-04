export default function BrandMark({ size = 34 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ztGrad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4285FF" />
          <stop offset="100%" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="36" height="36" rx="10" fill="rgba(16,22,38,0.9)" stroke="url(#ztGrad)" strokeWidth="1.6" />
      <path
        d="M12 13.5H27.5L13 26.5H28"
        stroke="url(#ztGrad)"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="28" cy="13.5" r="2.1" fill="#4285FF" />
      <circle cx="12.5" cy="26.5" r="2.1" fill="#8B5CF6" />
    </svg>
  );
}

