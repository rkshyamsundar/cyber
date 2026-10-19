import { Link } from 'react-router-dom'

export default function EmergencyButton() {
  return (
    <Link
      to="/#emergency"
      className="btn btn-danger fixed right-4 bottom-4 z-50 !px-4 !py-3 !text-sm shadow-xl"
      aria-label="Emergency help: I think I am being scammed"
      style={{ animation: 'kavach-pulse 2.4s ease-in-out infinite' }}
    >
      <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-cream" />
      <span className="hidden sm:inline">I think I&rsquo;m being scammed</span>
      <span className="sm:hidden">Scam help</span>
    </Link>
  )
}
