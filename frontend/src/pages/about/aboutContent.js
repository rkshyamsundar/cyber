/**
 * About page content.
 *
 * Every factual claim here is checked against the repository:
 *  - backend/main.py                 — 4 routes, no database, no file writes, no logging
 *  - backend/detection/app_lookup.py — the only outbound call (Google Play)
 *  - frontend/src/api.js             — mock by default; a live build posts to the backend
 *  - frontend/src/context/*          — the only two browser storage keys
 *  - frontend/src/pages/ScamRadar.jsx— the "Official guidance" / "Demonstration" labels
 *  - docs/files/prd.md               — topic, PO5, PO6, SDG 16
 *
 * Anything that cannot be verified in the repository is left as a visible
 * [PLACEHOLDER] for the team to fill in before launch. Nothing is invented.
 */

/**
 * Shared project mailbox.
 *
 * PLACEHOLDER — no shared team address exists in the repository yet.
 * Replace this one value and every mailto link on the About page follows.
 */
export const TEAM_EMAIL = '[PROJECT_TEAM_EMAIL]'

/** Build a mailto with a correctly encoded subject and body. */
export function mailto(subject, body = '') {
  let url = `mailto:${TEAM_EMAIL}?subject=${encodeURIComponent(subject)}`
  if (body) url += `&body=${encodeURIComponent(body)}`
  return url
}

/* ---------- 1 · What this is ---------- */

export const INTRO = {
  eyebrow: 'IsItAScam? · project information',
  title: 'About IsItAScam?',
  lede: 'IsItAScam? helps people spot phishing, digital-arrest scams, and suspicious apps, practise safer decisions, and prepare to report suspected cyber fraud. Built as a hackathon project focused on cybersecurity awareness.',
  facts: ['Seven tools', 'Rule-based detection', 'No account needed', 'Built for India'],
}

/* ---------- 2 · Why we built it ---------- */

export const WHY = {
  eyebrow: 'Why we built it',
  title: 'Awareness alone is not enough.',
  body: 'Scams often work by creating urgency, fear, or isolation before a person has time to verify a request. Awareness matters, but people also need practical guidance when a suspicious message, call, link, or app appears. IsItAScam? brings detection assistance, practice, and next-step guidance together in one place.',
}

/* ---------- 3 · The seven tools ---------- */

export const TOOLS = {
  eyebrow: 'What it does',
  title: 'Seven tools, one place.',
  lede: 'Every tool below is a working page in this build. Where a tool has a deliberate limit, its own card says so.',
  statusLabel: {
    live: 'Live',
    limited: 'Limited',
    demo: 'Demonstration',
  },
  items: [
    {
      title: 'Scam Checker',
      to: '/scam-checker',
      icon: 'search',
      status: 'live',
      body: 'Examine supported messages and links for suspicious indicators.',
      note: 'Rule-based indicators — not a malware scanner.',
    },
    {
      title: 'Digital Arrest Trainer',
      to: '/digital-arrest-trainer',
      icon: 'phone',
      status: 'live',
      body: 'Practise responding to simulated digital-arrest scam scenarios.',
      note: 'Entirely fictional scenarios, written for this build.',
    },
    {
      title: 'App Safety Scanner',
      to: '/app-scanner',
      icon: 'lock',
      status: 'limited',
      body: 'Assess supported app files or app-related indicators using the capabilities currently implemented.',
      note: 'Looks up a public Google Play listing and explains risky permissions. It cannot inspect an app already installed on your phone.',
    },
    {
      title: 'Pause & Protect',
      to: '/pause-protect',
      icon: 'pause',
      status: 'live',
      body: 'Use the existing pause and family-protection features.',
      note: 'A timer and a checklist. Nothing is sent anywhere.',
    },
    {
      title: 'Report a Scam',
      to: '/report-scam',
      icon: 'file',
      status: 'live',
      body: 'Prepare relevant information for a complaint or report using the currently implemented workflow.',
      note: 'Builds documents for you to file yourself.',
    },
    {
      title: 'Scam Radar',
      to: '/scam-radar',
      icon: 'radar',
      status: 'demo',
      body: 'Explore scam patterns and community reports, distinguishing verified information from demonstrations or unverified submissions.',
      note: 'Fixed entries in this build — there is no live community feed yet.',
    },
    {
      title: 'Learn',
      to: '/learn',
      icon: 'book',
      status: 'live',
      body: 'Read practical lessons and practise recognising common scam techniques.',
      note: 'Short reads and a practice quiz.',
    },
  ],
}

/* ---------- 4 · What it does NOT do ---------- */

export const LIMITS = {
  eyebrow: 'What it does not do',
  title: 'Limits, stated plainly.',
  items: [
    'IsItAScam? is not an official government, bank, police or law-enforcement service.',
    'It does not file a complaint with any authority. No integration in this build submits one for you.',
    'Risk results are indicators, not guarantees. A low-risk result does not prove that something is safe.',
    'For suspected cyber financial fraud in India, contact 1930, use the cybercrime.gov.in portal, and notify your bank and the police as appropriate.',
  ],
}

/* ---------- 5 · Privacy ---------- */

export const PRIVACY = {
  eyebrow: 'Privacy',
  title: 'What happens to what you type.',
  lede: 'The short version: nothing you type is stored, and this build contains no analytics or tracking. The details are worth knowing, so here they are.',
  facts: [
    {
      title: 'Nothing is stored',
      body: 'There is no database, no file writing and no message logging in this project, and no analytics or third-party tracking scripts. Your browser keeps only your theme choice and Simple Mode setting.',
    },
    {
      title: 'Where the check happens',
      body: 'In the demonstration build the Scam Checker scores a pasted message inside your browser tab. In a live deployment the text and link are sent to this project’s own scoring service for that one check — they are not written to disk, and not forwarded to anyone else.',
    },
    {
      title: 'App lookups and app files',
      body: 'The App Safety Scanner fetches a public Google Play listing, so the app name or package id you type is sent to Google to find it. In a live deployment an app file you select is uploaded to this project’s own service for that one check and is not kept; this build has no upload endpoint at all.',
    },
    {
      title: 'Reports and feedback stay on your device',
      body: 'Report a Scam builds documents for you to download and file yourself, and the feedback box copies your note to the clipboard. Nothing is uploaded, and no complaint is submitted.',
    },
  ],
  gap: 'There is no published privacy policy yet. What is described here is a property of the code, not a legal document.',
}

/* ---------- 6 · Where our information comes from ---------- */

export const SOURCES = {
  eyebrow: 'Where our information comes from',
  title: 'Guidance, reports and examples are not the same thing.',
  lede: 'Scam Radar labels every entry, and this page uses the same labels. The distinction matters, so it stays visible.',
  kinds: [
    {
      label: 'Official guidance',
      tone: 'ok',
      body: 'Advisories restated from public official sources — principally the cybercrime.gov.in portal and the 1930 national cyber-fraud helpline. Check the source yourself before acting on it.',
    },
    {
      label: 'Community submissions',
      tone: 'neutral',
      body: 'Reports sent in by the public. This build has no live community feed, so no entry carries this label today.',
    },
    {
      label: 'Unverified reports',
      tone: 'warn',
      body: 'Patterns reported without confirmation. Nothing here is presented as verified without evidence behind it.',
    },
    {
      label: 'Demonstration · unverified',
      tone: 'warn',
      body: 'Illustrative examples written for this build. They show how a scam is shaped — they are not real incidents.',
    },
  ],
  notice: 'Helpline and portal details can change. Always verify current information through official sources.',
}

/* ---------- 7 · Emergency strip ---------- */

export const EMERGENCY = {
  eyebrow: 'If money has already moved',
  title: 'These steps are official, and they are yours to take.',
  note: 'IsItAScam? prepares you for these steps. It does not perform them, and it does not run an emergency service.',
  actions: [
    {
      title: 'Call 1930',
      href: 'tel:1930',
      body: 'The national cyber-fraud helpline in India.',
    },
    {
      title: 'Visit cybercrime.gov.in',
      href: 'https://cybercrime.gov.in/',
      body: 'The official reporting portal — file a complaint and keep the NCRP acknowledgement number.',
    },
    {
      title: 'Inform your bank',
      href: null,
      body: 'Contact your bank on the number printed on your card or shown in its official app, and ask them to act on the transaction.',
    },
  ],
}

/* ---------- 8 · Contact and feedback ---------- */

export const CONTACT = {
  eyebrow: 'Contact and feedback',
  title: 'Reach the team, and one promise.',
  items: [
    {
      label: 'Team contact',
      body: 'One shared mailbox for the project. Use it for anything that is not a scam report.',
      cta: 'Email the team',
      href: mailto(
        'IsItAScam? — enquiry',
        'Hi IsItAScam? team,\n\n\n',
      ),
    },
    {
      label: 'Feedback',
      body: 'Tell us what worked and what did not. This opens your email application with the message ready to send.',
      cta: 'Send feedback',
      href: mailto(
        'IsItAScam? — feedback',
        'What worked well:\n\nWhat could be better:\n\n',
      ),
    },
    {
      label: 'Suggest a scam pattern',
      body: 'No in-app submission flow exists yet. This opens an email to the team with the subject filled in.',
      cta: 'Suggest a pattern',
      href: mailto(
        'IsItAScam? — scam pattern suggestion',
        'The scam pattern I noticed:\n\nWhere I saw it:\n\n',
      ),
    },
  ],
  trust: 'We will never ask you to send money, OTPs, PINs, or personal documents.',
}
