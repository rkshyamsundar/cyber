// Shared homepage copy. Kept in one place so each scroll section
// stays a thin layer over the same content as the original site.

export const MODULES = [
  {
    to: '/scam-checker',
    title: 'Scam Checker',
    desc: 'Paste a suspicious SMS, chat or link and get a plain-language verdict, the exact matching phrases, and concrete next steps.',
    icon: 'search',
  },
  {
    to: '/digital-arrest-trainer',
    title: 'Digital Arrest Trainer',
    desc: 'Walk through a fake police or CBI video call, make the choices, and see where the script tries to trap you.',
    icon: 'message',
  },
  {
    to: '/app-scanner',
    title: 'App Safety Scanner',
    desc: 'See which phone permissions turn a harmless-looking app into an OTP-reading risk.',
    icon: 'phone',
  },
  {
    to: '/pause-protect',
    title: 'Pause & Protect',
    desc: 'A calm pause timer and a short checklist for the minutes when the pressure is highest.',
    icon: 'pause',
  },
  {
    to: '/report-scam',
    title: 'Report a Scam',
    desc: 'Collect evidence, build a timeline and export a ready-to-share report — plus the official channels.',
    icon: 'file',
  },
  {
    to: '/scam-radar',
    title: 'Scam Radar',
    desc: 'Browse scam categories and pattern notes gathered for this demo — with clear labels for what is illustrative and what is official guidance.',
    icon: 'radar',
  },
  {
    to: '/learn',
    title: 'Learn & Practice',
    desc: 'Short guides on phishing, digital arrest and rogue apps, with quick quizzes to check what stuck.',
    icon: 'book',
  },
]

export const STEPS = [
  {
    title: 'Submit suspicious content',
    body: 'Paste a message, SMS or link into the Scam Checker. Nothing is saved.',
  },
  {
    title: 'Review the risk indicators',
    body: 'Get a verdict, the exact phrases that matched, and a plain-language explanation.',
  },
  {
    title: 'Follow the recommended safety steps',
    body: 'Clear actions: don’t pay, don’t click, preserve evidence, report through official channels.',
  },
]

export const GUIDES = [
  { to: '/learn', cat: 'Phishing', title: 'Why urgency is the first tell' },
  { to: '/learn', cat: 'Digital arrest', title: 'What a real agency will never ask' },
  { to: '/learn', cat: 'Apps', title: 'Permission red flags in plain words' },
]

export const PATTERNS = [
  'Fake arrest video calls demanding "verification deposits"',
  'Bank KYC SMS carrying raw IP-address links',
  'Flashlight and wallpaper apps requesting SMS access',
]

export const EMERGENCY_STEPS = [
  {
    title: 'Stop communicating',
    body: 'Block the number or account. Do not argue, explain, or confirm anything — including that you received their message.',
  },
  {
    title: 'Do not transfer money',
    body: 'No real police, bank or court demands payment over a call or video chat. Hang up before you move any money.',
  },
  {
    title: 'Preserve the evidence',
    body: 'Keep screenshots, call logs, chat history, URLs and transaction IDs. Do not delete anything yet.',
  },
  {
    title: 'Contact official channels',
    body: 'Call your bank’s fraud helpline first to freeze transactions, then use 1930 or cybercrime.gov.in.',
  },
]

export const STAT_LABELS = [
  { key: 'messages_checked', label: 'Messages checked' },
  { key: 'apps_scanned', label: 'Apps scanned' },
  { key: 'reports_submitted', label: 'Reports submitted' },
]

export const EASE = {
  out: 'power4.out',
  softOut: 'power3.out',
  inOut: 'expo.inOut',
}
