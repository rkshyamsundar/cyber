import { Link } from 'react-router-dom'
import Icon from './ui/Icon'

export default function EmergencyButton() {
  return (
    <Link
      to="/#emergency"
      className="btn btn-primary fixed right-3 bottom-3 z-50 shadow-2xl sm:right-5 sm:bottom-5"
      style={{ paddingInline: '0.9rem', paddingBlock: '0.7rem', fontSize: '0.85rem' }}
      aria-label="Emergency help: I think I am being scammed"
    >
      <Icon name="alert" size={16} strokeWidth={2} />
      <span className="hidden sm:inline">I think I&rsquo;m being scammed</span>
      <span className="sm:hidden">Scam help</span>
    </Link>
  )
}
