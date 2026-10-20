export const VERDICT_LABEL = {
  en: { safe: 'Safe-looking', suspicious: 'Suspicious', scam: 'Dangerous' },
  hi: { safe: 'सुरक्षित लगता है', suspicious: 'संदिग्ध', scam: 'खतरनाक' },
}

export const TYPE_LABEL = {
  en: {
    phishing: 'Phishing-style message',
    digital_arrest: 'Digital arrest script',
    malicious_app: 'Malicious app pattern',
    other: 'Other scam pattern',
    unknown: 'No clear scam pattern',
  },
  hi: {
    phishing: 'फिशिंग जैसा संदेश',
    digital_arrest: 'डिजिटल अरेस्ट स्क्रिप्ट',
    malicious_app: 'खतरनाक ऐप पैटर्न',
    other: 'अन्य घोटाला पैटर्न',
    unknown: 'कोई स्पष्ट घोटाला पैटर्न नहीं',
  },
}

export const ADVICE = {
  en: {},
  hi: {
    safe: 'कुछ भी स्पष्ट रूप से संदिग्ध नहीं दिखता। ओटीपी, पिन या पासवर्ड किसी को न दें। संदेह हो तो यहाँ फिर जाँचें।',
    suspicious:
      'सावधान रहें। किसी लिंक पर क्लिक न करें और पैसे न भेजें। संदेश में दिए नंबर के बजाय बैंक की आधिकारिक वेबसाइट या ऐप से नंबर लेकर पुष्टि करें।',
    scam: 'जवाब न दें, क्लिक न करें और पैसे न भेजें। प्रेषक को ब्लॉक करें। अगर आपने पैसे या जानकारी दे दी है, तो तुरंत बैंक से संपर्क करें और 1930 या cybercrime.gov.in पर शिकायत करें।',
  },
}

export const REASON_LABEL = {
  hi: {
    URGENCY: 'तुरंत कार्रवाई का दबाव बनाता है',
    AUTHORITY_IMPERSONATION: 'खुद को पुलिस, सरकार या बैंक अधिकारी बताता है',
    DIGITAL_ARREST: 'डिजिटल अरेस्ट की स्क्रिप्ट का इस्तेमाल करता है',
    SECRECY_ISOLATION: 'गुप्त रखने या कॉल पर बने रहने को कहता है',
    PAYMENT_PRESSURE: 'पैसे, ट्रांसफर या भुगतान की मांग करता है',
    CREDENTIAL_REQUEST: 'ओटीपी, पिन, पासवर्ड या पहचान की जानकारी मांगता है',
    ACCOUNT_THREAT: 'खाते को ब्लॉक या फ्रीज करने की धमकी देता है',
    BRAND_ACCOUNT_THREAT: 'बैंक का नाम लेकर खाते या केवाईसी की धमकी देता है',
    COMBINATION_AUTHORITY_PAYMENT: 'अधिकारी बनकर पैसे की मांग',
    COMBINATION_SECRECY_PAYMENT: 'गुप्त रखने के साथ पैसे की मांग',
    SHORTENED_URL: 'लिंक शॉर्टनर असली पता छिपाता है',
    IP_HOST: 'लिंक सीधे एक नंबर पते पर जाता है',
    NO_HTTPS: 'लिंक सुरक्षित नहीं है (https नहीं)',
    LOOKALIKE_DOMAIN: 'वेबसाइट का नाम किसी बड़ी कंपनी की नकल है',
    SUSPICIOUS_TLD: 'डोमेन का अंत स्पैम के लिए आम है',
    PUNYCODE: 'लिंक में छिपे हुए अक्षर हैं',
    EXCESSIVE_SUBDOMAINS: 'लिंक में असामान्य रूप से कई उप-भाग हैं',
    AT_SYMBOL_IN_URL: 'लिंक में @ असली पता छिपा सकता है',
    UPI_COLLECT: 'यह कलेक्ट अनुरोध है, इससे पैसे कट सकते हैं',
    UNKNOWN_PAYEE: 'भुगतान पाने वाला ज्ञात व्यवसाय नहीं है',
  },
}

export const ACTIONS = {
  en: [
    'Hang up. A real agency will never keep you on a video call.',
    'Do not click any link in the message.',
    'Never share an OTP, PIN, password or CVV.',
    'Call 1930 if money has already moved.',
    'Tell a family member or friend before you act.',
  ],
  hi: [
    'फोन काट दें। असली एजेंसी कभी वीडियो कॉल पर नहीं रोकती।',
    'संदेश में किसी लिंक पर क्लिक न करें।',
    'ओटीपी, पिन, पासवर्ड या सीवीवी कभी साझा न करें।',
    'अगर पैसे जा चुके हैं तो 1930 पर कॉल करें।',
    'कुछ करने से पहले परिवार या दोस्त को बताएं।',
  ],
}

export function verdictLabel(verdict, lang = 'en') {
  return (VERDICT_LABEL[lang] || VERDICT_LABEL.en)[verdict] || 'Result'
}

export function typeLabel(type, lang = 'en') {
  return (TYPE_LABEL[lang] || TYPE_LABEL.en)[type] || TYPE_LABEL.en.unknown
}

export function adviceFor(result, lang = 'en') {
  if (lang === 'hi' && ADVICE.hi[result.verdict]) return ADVICE.hi[result.verdict]
  return result.advice
}

export function reasonLabel(reason, lang = 'en') {
  if (lang === 'hi' && REASON_LABEL.hi[reason.code]) return REASON_LABEL.hi[reason.code]
  return reason.label
}

export function actionsFor(lang = 'en') {
  return ACTIONS[lang] || ACTIONS.en
}

export function linkFlagLabel(flag, fallback, lang = 'en') {
  if (lang === 'hi' && REASON_LABEL.hi[flag.toUpperCase()]) {
    return REASON_LABEL.hi[flag.toUpperCase()]
  }
  return fallback
}
