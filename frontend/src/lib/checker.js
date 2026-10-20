export const EXAMPLES = [
  {
    label: 'Digital arrest message',
    text: 'This is CBI. A case is registered against you. Stay on the video call and transfer Rs 50,000 for verification. Do not tell anyone.',
    url: '',
  },
  {
    label: 'Fake bank SMS',
    text: 'HDFC Bank: Your account will be blocked. Share your OTP immediately. http://192.168.0.10/verify',
    url: '',
  },
  {
    label: 'Safe message',
    text: 'Your order has shipped and will arrive Thursday.',
    url: '',
  },
]

export const FLAG_LABELS = {
  shortened_url: 'Uses a link shortener that hides the real destination',
  ip_host: 'The link points at a raw number address, not a real website name',
  no_https: 'The link is not secure (no https)',
  lookalike_domain: 'The website name imitates a well-known brand',
  suspicious_tld: 'The website ends in a domain often used for spam',
  punycode: 'The link contains hidden characters that disguise its name',
  excessive_subdomains: 'The link has an unusual number of sub-parts',
  at_symbol_in_url: 'The link uses @ in a way that can hide the real address',
}

export const FLAG_TONES = ['warn', 'danger']
