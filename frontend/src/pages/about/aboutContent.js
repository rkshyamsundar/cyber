/**
 * About page content.
 *
 * Every claim here is checked against the implementation:
 *  - backend/detection/patterns.py  — 6 rule groups, 2 combination rules
 *  - backend/detection/url_checks.py — 8 link heuristics
 *  - backend/detection/scoring.py   — weights, thresholds, cap
 *  - backend/main.py                — no database, no file writes, 3 counters
 *  - backend/detection/app_lookup.py — the single outbound request
 *
 * Nothing here is a statistic, testimonial, award or certification.
 */

export const HERO = {
  eyebrow: 'About IsItAScam?',
  headline: ['Trust should be earned.', 'Safety should be accessible.'],
  copy:
    'IsItAScam? helps people pause, examine suspicious messages and links, recognise common scam tactics, and find practical next steps before making a risky decision.',
  primary: { to: '/scam-checker', label: 'Open the Scam Checker' },
  secondary: { to: '/learn', label: 'Read the guides' },
  caption: 'No account. No message history. Nothing uploaded.',
}

/* ---------- 2 · The problem and the principle ---------- */

export const PROBLEM = {
  eyebrow: 'The problem',
  title: 'The pressure is engineered. The pause is not.',
  body:
    'Almost every scam runs the same three moves: manufacture urgency, borrow an authority you already trust, and ask for something irreversible while you are off balance. IsItAScam? makes that pattern visible in seconds — before you tap, transfer, or read a code out loud.',
  pressures: [
    {
      icon: 'clock',
      title: 'Manufactured urgency',
      body: 'A deadline that did not exist five minutes ago.',
    },
    {
      icon: 'users',
      title: 'Borrowed authority',
      body: 'A bank, a police station or a ministry — allegedly on the line.',
    },
    {
      icon: 'lock',
      title: 'A request for secrets',
      body: 'An OTP, a PIN, a CVV, a “verification deposit”.',
    },
    {
      icon: 'radar',
      title: 'A link that is almost right',
      body: 'One character out from a bank you know. That is the point.',
    },
    {
      icon: 'phone',
      title: 'A voice on the call',
      body: 'Kept on the line, told not to hang up, told not to tell anyone.',
    },
    {
      icon: 'message',
      title: 'A decision before you are ready',
      body: 'Money, a code, a signature — asked for while you are still catching up.',
    },
  ],
  stages: [
    {
      key: 'pause',
      title: 'Pause',
      body:
        'Resist urgency, intimidation and unexpected requests. A deadline set by a stranger is not a deadline.',
      note: 'The scammer needs you to act before you think.',
    },
    {
      key: 'verify',
      title: 'Verify',
      body:
        'Check who is really sending. Inspect the link. Contact the organisation yourself, on a number from your card or their official site — never the one in the message.',
      note: 'Independent, not in the thread you were sent.',
    },
    {
      key: 'act',
      title: 'Then act',
      body:
        'Use the guidance and the official channels: your bank, 1930, cybercrime.gov.in, or your local police station.',
      note: 'Official channels act. This site only prepares you.',
    },
  ],
  caveat:
    'A pattern match is a reason to look closer. It is never proof that a message is safe, and never proof that it is fraudulent.',
  mappings: [
    {
      po: 'PO5',
      title: 'Modern Tool Usage',
      text: 'Scam patterns turned into a check anyone can run in seconds.',
    },
    {
      po: 'PO6',
      title: 'The Engineer and Society',
      text: 'Honest limitations, no message storage, reporting left to official channels.',
    },
    {
      po: 'SDG 16',
      title: 'Peace, Justice and Strong Institutions',
      text: 'Combating fraud, with 1930 and cybercrime.gov.in one tap away.',
    },
  ],
}

/* ---------- 3 · How IsItAScam? helps ---------- */

export const HELP = {
  eyebrow: 'How IsItAScam? helps',
  title: 'Seven tools, grouped by the moment you need them.',
  intro:
    'Every entry is a working page in this build. Where a tool has a deliberate limit, it says so on its own row.',
  groups: [
    {
      group: 'Detect',
      items: [
        {
          icon: 'search',
          title: 'Scam Checker',
          to: '/scam-checker',
          status: 'live',
          body:
            'Paste text or a link. Six weighted categories of scam language and eight link heuristics are checked, and you get the exact phrases that matched.',
        },
        {
          icon: 'phone',
          title: 'App Safety Scanner',
          to: '/app-scanner',
          status: 'partial',
          body:
            'Looks up a public Google Play listing by name or package id, and explains risky permissions. It cannot inspect the copy installed on your phone.',
        },
      ],
    },
    {
      group: 'Practise',
      items: [
        {
          icon: 'message',
          title: 'Digital Arrest Trainer',
          to: '/digital-arrest-trainer',
          status: 'live',
          body: 'A simulated fake police or CBI call with branching choices, so you can see where the script traps you.',
        },
        {
          icon: 'pause',
          title: 'Pause & Protect',
          to: '/pause-protect',
          status: 'live',
          body: 'A short, quiet timer and a checklist for the minutes when the pressure is highest.',
        },
        {
          icon: 'book',
          title: 'Learn & Practice',
          to: '/learn',
          status: 'live',
          body: 'Three short reads on urgency, digital arrest and app permissions, plus a five-question quiz.',
        },
      ],
    },
    {
      group: 'Report',
      items: [
        {
          icon: 'file',
          title: 'Report a Scam',
          to: '/report-scam',
          status: 'live',
          body:
            'Finds your bank’s helpline, walks through the cybercrime portal, and generates bank and police documents. It files nothing for you.',
        },
        {
          icon: 'radar',
          title: 'Scam Radar',
          to: '/scam-radar',
          status: 'demo',
          body:
            'A browsable set of scam categories and pattern notes. Demonstration content, clearly labelled.',
        },
      ],
    },
  ],
  statusLabel: {
    live: 'Live',
    partial: 'Limited',
    demo: 'Demonstration',
  },
  flow: {
    title: 'How a safety check works',
    lede: 'The checker is a transparent checklist. Here is the whole of it.',
    steps: [
      {
        step: '01',
        title: 'You submit the message or link',
        body: 'Up to 5,000 characters of text, a link, or both.',
      },
      {
        step: '02',
        title: 'Six categories of scam language',
        body: 'Urgency, authority impersonation, digital arrest, secrecy, payment pressure, credential requests — 54 phrases, each weighted.',
      },
      {
        step: '03',
        title: 'Eight link heuristics',
        body: 'Shorteners, raw IP hosts, missing https, lookalike domains, suspicious endings, disguised characters, subdomains, hidden @ signs.',
      },
      {
        step: '04',
        title: 'Findings are scored and banded',
        body: '0–29 Safe-looking, 30–59 Suspicious, 60–100 Dangerous. Capped at 100.',
      },
      {
        step: '05',
        title: 'You get the evidence and the next step',
        body: 'The exact phrase that matched, plus advice on what to verify and where to go.',
      },
    ],
    notes: [
      {
        title: 'No model is trained for this',
        body: 'A transparent rule set, not a black box. The same input always gives the same result, and you can read exactly why.',
      },
      {
        title: 'One signal is never enough',
        body: 'The heaviest single category is worth 25 points, below the 30-point threshold for Suspicious. Two kinds of signal are needed to be flagged.',
      },
      {
        title: 'It runs with the internet off',
        body: 'A safety check makes no network requests at all. A checklist does not need a connection.',
      },
    ],
  },
}

/* ---------- 4 · Privacy, limitations, audience ---------- */

export const TRUST = {
  eyebrow: 'Privacy, limitations and who it serves',
  title: 'The honest version.',
  privacy: {
    title: 'What happens to what you type',
    lede:
      'A message you paste is read, scored and forgotten — never written to disk, never stored in a database, never sent to a third party.',
    facts: [
      {
        title: 'Analysed in memory',
        body: 'There is no database and no file-writing code. The text is scored in a function call, then discarded.',
      },
      {
        title: 'Not logged by the application',
        body: 'The only numbers kept are three counters of checks since the server started, which reset on restart.',
      },
      {
        title: 'No network calls',
        body: 'A safety check runs entirely on the server’s own rules. Your message never leaves the request that scored it.',
      },
      {
        title: 'Two browser preferences, nothing else',
        body: 'Your theme and Simple Mode toggles. No message text, no results, no history.',
      },
    ],
    exception: {
      title: 'One honest exception',
      body:
        'The App Safety Scanner looks up a public Google Play listing, so the app name or package id you type is sent to Google to fetch it. It is the only place something you type leaves the site.',
    },
    gap: {
      title: 'What we have not written yet',
      body:
        'There is no published privacy policy. The guarantees above are properties of the code, not a legal document.',
    },
  },
  limits: {
    title: 'What this tool cannot promise',
    lede: 'A tool that overstates itself is worse than no tool. These are the boundaries.',
    items: [
      {
        title: 'Indicators are not proof',
        body: 'A flagged message may be genuine, and a clean-looking one may not be.',
      },
      {
        title: 'A low score is not a guarantee',
        body: 'Safe-looking means no known indicator matched. It does not mean the message is safe.',
      },
      {
        title: 'Attackers adapt',
        body: 'The categories here are India-centric — CBI, cybercrime, UPI, Aadhaar, RBI, major bank names — so tactics from elsewhere may pass through.',
      },
      {
        title: 'Not a detection guarantee',
        body: 'The test suite holds the checker to at least eight of ten scam samples and eight of ten benign samples classifying correctly.',
      },
      {
        title: 'It does not replace verification',
        body: 'Important financial or government requests still have to be confirmed independently, on a channel you chose.',
      },
      {
        title: 'It is not an investigation',
        body: 'Nothing here files a complaint or reaches law enforcement. That is what 1930, cybercrime.gov.in and your police station are for.',
      },
    ],
  },
  audience: {
    title: 'Who it is for',
    lede: 'The people most targeted by these scams are the least served by security jargon.',
    groups: [
      { title: 'Everyday phone users', body: 'A few seconds, no account, no install, no jargon.' },
      { title: 'Older adults', body: 'Plain guidance, large targets, no assumed knowledge.' },
      { title: 'Families helping each other', body: 'A shared reference point when a relative forwards something odd.' },
      { title: 'People who want reasons', body: 'Every result shows the phrase that matched, so the judgement stays yours.' },
    ],
    future:
      'Broader language coverage and a genuinely low-bandwidth mode are intended directions, not shipped features. Today only part of the result text is available in Hindi, behind a build flag.',
  },
}

/* ---------- 5 · Closing ---------- */

export const CLOSING = {
  eyebrow: 'One more thing',
  title: 'When something feels wrong, take a moment to check.',
  body:
    'Verify the details, understand the warning signs, and choose your next step with more confidence.',
  actions: [
    { to: '/scam-checker', label: 'Open the Scam Checker', variant: 'primary' },
    { to: '/learn', label: 'Read the guides', variant: 'outline' },
    { to: '/report-scam', label: 'Build a report', variant: 'outline' },
  ],
  footnote:
    'Official complaints are filed on cybercrime.gov.in, on 1930, or at your police station. IsItAScam? prepares you for them — it does not file for you.',
  feedback: {
    title: 'Tell us what to fix',
    body:
      'This is a demonstration build with no feedback backend. Write your note, copy it, and paste it into your team’s channel.',
    goodLabel: 'What worked',
    betterLabel: 'What could be better',
    goodPlaceholder: 'The checker caught the digital arrest sample…',
    betterPlaceholder: 'The mobile menu closes too fast…',
    button: 'Copy feedback',
    empty: 'Write something first — one line is enough.',
    done: 'Copied to clipboard — paste it into your team’s channel.',
    failed: 'Could not access the clipboard. Select and copy the fields manually.',
  },
}
