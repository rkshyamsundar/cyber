import { describe, expect, it } from 'vitest'
import {
  actionsFor,
  adviceFor,
  linkFlagLabel,
  reasonLabel,
  typeLabel,
  verdictLabel,
} from './i18n'

describe('Hindi result copy', () => {
  it('translates verdicts, types and advice, falling back to English', () => {
    expect(verdictLabel('scam', 'hi')).toBe('खतरनाक')
    expect(verdictLabel('scam')).toBe('Dangerous')
    expect(typeLabel('digital_arrest', 'hi')).toBe('डिजिटल अरेस्ट स्क्रिप्ट')
    expect(adviceFor({ verdict: 'scam', advice: 'English advice' }, 'hi')).toMatch(/जवाब न दें/)
    expect(adviceFor({ verdict: 'unknown', advice: 'English advice' }, 'hi')).toBe('English advice')
  })

  it('translates reasons, link flags and the action list', () => {
    expect(reasonLabel({ code: 'URGENCY', label: 'Urgency' }, 'hi')).toMatch(/तुरंत/)
    expect(linkFlagLabel('NO_HTTPS', 'No HTTPS', 'hi')).toMatch(/सुरक्षित नहीं/)
    expect(linkFlagLabel('NO_HTTPS', 'No HTTPS')).toBe('No HTTPS')
    expect(actionsFor('hi')).toHaveLength(5)
    expect(actionsFor('hi')[0]).toMatch(/फोन काट दें/)
  })
})
