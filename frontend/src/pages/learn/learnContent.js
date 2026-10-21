/**
 * Learn page content.
 *
 * The three lesson texts and the five quiz questions are preserved verbatim
 * from the previous Learn page — same questions, same answers, same
 * scoring. The sequences, capability tables and takeaways only restate what
 * those paragraphs already say; no new security advice is introduced.
 */

export const HERO = {
  eyebrow: 'Module 07 · Learn & Practice',
  title: 'Learn the script. Then beat it.',
  lede: 'Recognise common scam tactics, practise safer responses, and learn what to do when something feels wrong.',
  outline: [
    { n: '01', kind: 'Lesson', title: 'Why urgency is the first tell', to: '#phishing' },
    { n: '02', kind: 'Lesson', title: 'What a real agency will never ask', to: '#arrest' },
    { n: '03', kind: 'Lesson', title: 'Permission red flags in plain words', to: '#apps' },
    { n: '04', kind: 'Practise', title: 'Digital Arrest Trainer', to: '#trainer' },
    { n: '05', kind: 'Check', title: 'The five-question quiz', to: '#quiz' },
  ],
}

/* ---------- Section B · the three lessons ---------- */

export const LESSONS = [
  {
    id: 'phishing',
    cat: 'Phishing',
    title: 'Why urgency is the first tell',
    body: [
      'Every scam you will meet is on a clock: an account closes in one hour, a warrant is ready now, a refund expires today. Real institutions work in business days and written notices, not in shouted deadlines.',
      'The practical test: stop and name the deadline out loud. If the only reason to act fast is someone else’s timer, that is the tell. Genuine banks and agencies give you time to verify through a number you already trust.',
      'Pair the pause with an independent check — call the official number from your card or the agency website, never the number in the message.',
    ],
    diagram: {
      label: 'The script, in three moves',
      type: 'sequence',
      steps: [
        { n: '01', title: 'A deadline appears', body: 'The account closes in one hour. The refund expires today.' },
        { n: '02', title: 'The pressure lands', body: 'Act now or lose it — there is no time to check.' },
        { n: '03', title: 'The request arrives', body: 'An OTP, a PIN, or a link to click.' },
      ],
    },
    takeaway:
      'Name the deadline out loud. If the only reason to act fast is someone else’s timer, that is the tell — then verify on a number you already trust, never the one in the message.',
  },
  {
    id: 'arrest',
    cat: 'Digital arrest',
    title: 'What a real agency will never ask',
    body: [
      'A “digital arrest” script puts you on camera, tells you a case is registered against you, forbids you from disconnecting, and then asks for money or an OTP. Each of those four beats is already the crime in progress.',
      'No police, CBI or customs process in India runs on a personal video call, and no case is closed by transferring a “verification deposit”. Arrests happen with warrants and local officers, not with a Zoom link.',
      'If you are ever on such a call: disconnect, then call your local police on a published number or 1930. The call ending costs you nothing — staying on costs people their savings.',
    ],
    diagram: {
      label: 'The four beats of the call',
      type: 'sequence',
      steps: [
        { n: '01', title: 'Fake authority', body: 'A case is registered against you, on camera.' },
        { n: '02', title: 'Urgency and threats', body: 'Disconnect and the warrant is executed immediately.' },
        { n: '03', title: 'Isolation', body: 'Stay on the line. Do not tell your family or your bank.' },
        { n: '04', title: 'The demand', body: 'A “verification deposit”, or an OTP read out loud.' },
      ],
    },
    takeaway:
      'No police, CBI or customs process in India runs on a personal video call, and no case is closed by transferring a “verification deposit”. If you are ever on such a call: disconnect, then call your local police on a published number or 1930.',
  },
  {
    id: 'apps',
    cat: 'Apps',
    title: 'Permission red flags in plain words',
    body: [
      'Permissions are capabilities: READ_SMS can see one-time codes, accessibility access can read your screen and tap for you, screen-overlay can hide a fake login over a real one.',
      'A utility app — torch, wallpaper, calculator — with any of those permissions has no honest use for them. The combination is the red flag, not any single permission alone.',
      'Install from the official store, read the permission list before first launch, and if a flashlight asks for your messages, uninstall rather than investigate.',
    ],
    diagram: {
      label: 'What each permission unlocks',
      type: 'capabilities',
      rows: [
        { perm: 'READ_SMS', capability: 'can see one-time codes' },
        { perm: 'Accessibility access', capability: 'can read your screen and tap for you' },
        { perm: 'Screen overlay', capability: 'can hide a fake login over a real one' },
      ],
    },
    takeaway:
      'A single permission does not prove an app is malicious — but a torch, wallpaper or calculator has no honest use for any of these three. Read the list before the first launch, and uninstall rather than investigate.',
  },
]

/* ---------- Section C · the trainer ---------- */

export const TRAINER = {
  eyebrow: 'Practise',
  title: 'Digital Arrest Trainer',
  lede: 'Reading about the script is one thing. The trainer puts you on a fake police or CBI video call, lets you make the choices, and shows you exactly where the script tries to trap you.',
  badge: 'Simulated scenario',
  points: [
    'Two staged calls — a “digital arrest” video call and a “customs package” call.',
    'Every line is written for this build. No real case, no real caller, no money involved.',
    'Each choice explains why it holds the script together, or breaks it.',
  ],
  cta: 'Open the trainer',
  to: '/digital-arrest-trainer',
}

/* ---------- Section D · the quiz ---------- */

export const QUIZ = [
  {
    q: '“Your account will be blocked in 1 hour. Share your OTP now.” What is the right move?',
    options: [
      'Share the OTP quickly to keep the account open',
      'Ignore the message and call your bank from the number on your card',
      'Reply and ask them to prove identity first',
    ],
    answer: 1,
    why: 'No bank blocks an account for ignoring a message, and no bank ever needs your OTP. Verify on a number you already trust.',
  },
  {
    q: 'A caller says you are under “digital arrest” on video. Is this real?',
    options: [
      'Yes, if they can show an ID on camera',
      'Yes, if they mention a case number',
      'Never — no Indian agency conducts arrests over video calls',
    ],
    answer: 2,
    why: 'Digital arrest is a fabricated process. Real legal action uses warrants and in-person officers.',
  },
  {
    q: 'Which combination is a hard red flag for a flashlight app?',
    options: [
      'READ_SMS + BIND_ACCESSIBILITY_SERVICE',
      'VIBRATE + POST_NOTIFICATIONS',
      'INTERNET + BATTERY_STATS',
    ],
    answer: 0,
    why: 'Reading SMS plus accessibility access lets an app capture codes and operate your screen — a torch needs neither.',
  },
  {
    q: 'A link reads http://192.168.0.10/verify. What does that tell you?',
    options: [
      'It is a local network address being used as a website — suspicious',
      'It is faster than a normal link',
      'It proves the site is secure',
    ],
    answer: 0,
    why: 'Real sites use names and https. Raw IP addresses in links are a classic phishing marker.',
  },
  {
    q: 'Money has already gone via UPI. What is the first call?',
    options: [
      'The police station nearest to you',
      'Your bank’s fraud helpline (then 1930)',
      'The number that called you',
    ],
    answer: 1,
    why: 'The first minutes belong to the bank — they can freeze or recall. Then report on 1930 or cybercrime.gov.in.',
  },
]

export function badgeFor(score, total) {
  const pct = score / total
  if (pct === 1) return { title: 'Pattern spotter', note: 'Full marks — you read scripts like a manual.' }
  if (pct >= 0.8) return { title: 'Sharp eyes', note: 'One slip from a clean run. Skim the guides again.' }
  if (pct >= 0.6) return { title: 'Getting there', note: 'The core tells are landing. Repeat the quiz after the guides.' }
  return { title: 'Start with the guides', note: 'Read the three articles above, then come back — the quiz follows them closely.' }
}

/* ---------- Section E · emergency ---------- */

export const EMERGENCY = {
  eyebrow: 'If something is happening right now',
  title: 'Official channels, not ours.',
  note: 'IsItAScam? prepares you to act — it does not submit official complaints. Reporting happens through 1930, the cybercrime portal, and your bank.',
  actions: [
    {
      title: 'Call 1930',
      href: 'tel:1930',
      body: 'The national cyber-fraud helpline in India.',
    },
    {
      title: 'Visit cybercrime.gov.in',
      href: 'https://cybercrime.gov.in',
      body: 'The official reporting portal — file a complaint and keep the NCRP acknowledgement number.',
    },
    {
      title: 'Inform your bank',
      href: null,
      body: 'Call your bank’s fraud helpline on the number printed on your card and ask them to act on the transaction.',
    },
  ],
}
