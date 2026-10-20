const PATHS = {
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5L21 21" />
      <path d="M8 10.5l2 2 4-4.5" />
    </>
  ),
  message: (
    <>
      <path d="M4 5h16v11H9l-5 4V5z" />
      <path d="M12 8v4" />
      <path d="M12 14.6v.1" />
    </>
  ),
  phone: (
    <>
      <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
      <path d="M10 6.5h4" />
      <path d="M9.5 13.5l1.8 1.8 3.4-3.6" />
    </>
  ),
  pause: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M10 9v6M14 9v6" />
    </>
  ),
  file: (
    <>
      <path d="M6 2.5h8.5L19 7v14.5H6V2.5z" />
      <path d="M14 2.5V7h5" />
      <path d="M9 12h6M9 15.5h4" />
    </>
  ),
  radar: (
    <>
      <path d="M12 12l6.4-3.7" />
      <path d="M5.6 15.7A7.5 7.5 0 0112 4.5" />
      <path d="M3.5 18A10 10 0 0112 2" />
      <circle cx="12" cy="12" r="1.4" />
    </>
  ),
  book: (
    <>
      <path d="M12 6.5C10.5 5 8.5 4.3 4 4.5v14c4.5-.2 6.5.5 8 2 1.5-1.5 3.5-2.2 8-2v-14c-4.5-.2-6.5.5-8 2z" />
      <path d="M12 6.5v14" />
    </>
  ),
  check: <path d="M4 12.5l5 5L20 6.5" />,
  alert: (
    <>
      <path d="M12 3L1.8 20.5h20.4L12 3z" />
      <path d="M12 9v5" />
      <path d="M12 17.4v.1" />
    </>
  ),
  close: <path d="M5 5l14 14M19 5L5 19" />,
  arrowRight: <path d="M4 12h15M13 6l6 6-6 6" />,
  arrowUpRight: <path d="M6 18L18 6M9 6h9v9" />,
  moon: <path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2v2.4M12 19.6V22M2 12h2.4M19.6 12H22M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M19.1 4.9l-1.7 1.7M6.6 17.4l-1.7 1.7" />
    </>
  ),
  menu: <path d="M3 6h18M3 12h18M3 18h18" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </>
  ),
  external: (
    <>
      <path d="M14 4h6v6" />
      <path d="M20 4l-9 9" />
      <path d="M18 14v5.5H4.5V6H10" />
    </>
  ),
  lock: (
    <>
      <rect x="4.5" y="10.5" width="15" height="10" rx="2" />
      <path d="M8 10.5V7a4 4 0 018 0v3.5" />
    </>
  ),
  chevronDown: <path d="M5 8.5l7 7 7-7" />,
  copy: (
    <>
      <rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2" />
      <path d="M15.5 5.5H6a1.5 1.5 0 00-1.5 1.5v9.5" />
    </>
  ),
  download: (
    <>
      <path d="M12 3v12" />
      <path d="M7 10.5l5 5 5-5" />
      <path d="M4 20h16" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v6" />
      <path d="M12 7.2v.1" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 19.5c.4-3.1 2.6-5 5.5-5s5.1 1.9 5.5 5" />
      <path d="M15.5 5.4a3.2 3.2 0 010 5.6" />
      <path d="M17.5 14.9c1.9.5 3.1 2.1 3.4 4.6" />
    </>
  ),
  pauseBadge: (
    <>
      <path d="M12 3l7.5 3v5.5c0 4.3-3 8-7.5 9.5-4.5-1.5-7.5-5.2-7.5-9.5V6L12 3z" />
      <path d="M10 9.5v5M14 9.5v5" />
    </>
  ),
}

export default function Icon({ name, size = 20, className = '', strokeWidth = 1.6, ...rest }) {
  const paths = PATHS[name]
  if (!paths) return null
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...rest}
    >
      {paths}
    </svg>
  )
}
