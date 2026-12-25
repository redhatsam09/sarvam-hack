'use strict';
/* Scam-pattern rules. Runs offline; same input, same verdict. No single
   keyword makes it red, categories must combine. An OTP on its own is not
   a sign; being asked to share it is. The lowest verdict never says
   "safe", only that no known signs were found. Display strings are
   always English; Hindi and Bengali live only in the voice object, for
   speech. Patterns still match Hindi and Bengali scam text. */

const CATEGORIES = [
  {
    id: 'authority_threat',
    label: 'Claims to be police, court or customs, and threatens you',
    patterns: [
      'digital arrest', 'arrest warrant', 'arrest you', 'will arrest', 'son is in trouble', 'daughter is in trouble', 'police case', 'cyber cell', 'cbi', 'customs seized',
      'court notice', 'case registered', 'illegal items', 'parcel seized', 'thana theke',
      'mamla hoyeche', 'greftar', 'giraftar', 'case ho gaya', 'पुलिस', 'गिरफ्तार', 'मामला',
      'পুলিশ', 'মামলা হয়েছে', 'গ্রেফতার', ],
  },
  {
    id: 'secrecy_isolation',
    label: 'Tells you not to tell anyone, and not to hang up',
    patterns: [
      "don't tell anyone", 'do not tell anyone', 'dont tell anyone', 'secret investigation',
      "don't disconnect", 'do not disconnect', 'stay on video', 'stay on the call',
      'kisi ko mat batao', 'call cut mat karo', 'do not cut', 'video call', 'stay on call', 'dont tell anyone', "don't tell", 'kauke bolo na', 'phone katben na',
      'কাউকে বলবেন না', 'ফোন কাটবেন না', 'किसी को मत बताओ', 'फोन मत काटो',
      ],
  },
  {
    id: 'urgency',
    label: 'Hurries you — “today”, “one hour”, “last chance”',
    patterns: [
      'within 1 hour', 'in one hour', 'blocked today', 'account will be blocked', 'expires today',
      'right now or', 'last chance', '10 minutes left', '15 minutes',
      'ajkei bondho', 'aaj hi band', 'आज ही बंद',
      'আজই বন্ধ', ],
  },
  {
    id: 'money_movement',
    label: 'Asks you to send money',
    patterns: [
      'transfer money', 'safe account', 'send money', 'pay the fee', 'pay fee', 'upi to',
      'scan the qr', 'scan qr', 'pay now', 'send rs', 'send ₹', 'parcel problem', 'clearance fee', 'taka pathao', 'taka transfer',
      'paise bhejo', 'transfer karo', 'টাকা পাঠান', 'টাকা ট্রান্সফার', 'पैसे भेजो', 'पैसे भेजें',
      ],
  },
  {
    id: 'credential_ask',
    label: 'Asks you to share an OTP or PIN',
    patterns: [], // handled by proximity regex below — OTP alone must NOT match
  },
  {
    id: 'remote_access_link',
    label: 'Asks you to tap a link or install an app',
    patterns: [
      'click the link', 'click this link', 'download this app', 'install this app', 'anydesk',
      'teamviewer', 'install apk', 'link-e click', 'app download korun', 'link par click',
      'লিংকে ক্লিক', 'অ্যাপ ডাউনলোড', 'लिंक पर क्लिक', 'ऐप डाउनलोड', ],
  },
  {
    id: 'guaranteed_return',
    label: 'Promises double money or sure profit',
    patterns: [
      'double money', 'double your money', 'double your income', 'registration fee', 'work from home', 'guaranteed profit', 'guaranteed return',
      'money doubles', 'taka dwigun', 'paisa double', 'munafa pakka', 'টাকা দ্বিগুণ',
      'पैसा दोगुना', 'पक्का मुनाफा', ],
  },
  {
    id: 'new_number_emergency',
    label: 'New number, claiming a family emergency',
    patterns: [
      'my new number', 'this is my new number', "don't call my old number", 'do not call my number',
      'hospital deposit', 'in police custody', 'mera naya number', 'eta amar notun number',
      'এটা আমার নতুন নম্বর', 'यह मेरा नया नंबर', ],
  },
];

const CREDENTIAL_RE =
  /\b(otp|pin|cvv|code)\b[^.]{0,40}\b(share|tell|read|give|batao|bataiye|bolun|bolo|bolben)\b|\b(share|tell|read|give|batao|bataiye|bolun|bolo)\b[^.]{0,40}\b(otp|pin|cvv|code)\b|otp[^.]{0,30}(বলুন|বলো|दो|बताओ)|(বলুন|बताओ)[^.]{0,30}otp/i;

function normalize(text) {
  return String(text || '').toLowerCase().replace(/\s+/g, ' ').trim();
}

/* Remove 4-8 digit sequences (possible OTPs) before storing, logging or sending text to Sarvam. */
function redactDigits(text) {
  return String(text || '').replace(/\b\d{4,8}\b/g, '••••');
}

function detectCategories(text) {
  const t = normalize(text);
  const found = [];
  for (const cat of CATEGORIES) {
    if (cat.id === 'credential_ask') {
      if (CREDENTIAL_RE.test(t)) found.push(cat.id);
      continue;
    }
    if (cat.patterns.some((p) => t.includes(p))) found.push(cat.id);
    else if (cat.id === 'money_movement' && /\bsend\b[^.]{0,20}\b\d{3,}\b/.test(t)) found.push(cat.id);
  }
  return found;
}

const VERDICTS = {
  red: {
    level: 'red',
    headline: {
      en: 'Stop. This looks like a scam — you have done nothing wrong.',
      bn: 'থামুন। এটি প্রতারণা বলে মনে হচ্ছে।',
      hi: 'रुकिए। यह धोखाधड़ी लगती है।',
    },
    action: {
      en: 'Hang up now. Don’t pay. Don’t share OTP. Call family on the number you already have saved. Then call 1930 to report it. If you already paid or shared an OTP, call your bank first, then 1930.',
      bn: 'এখনই ফোন কেটে দিন। টাকা দেবেন না, OTP বলবেন না। সেভ করা নম্বরে পরিবারকে ফোন করুন। 1930-এ জানান।',
      hi: 'अभी फोन काट दीजिए। पैसे न दें, OTP न बताएं। सेव किए नंबर पर परिवार को कॉल करें। 1930 पर रिपोर्ट करें।',
    },
  },
  yellow: {
    level: 'yellow',
    headline: {
      en: 'Wait. Check this before you do anything.',
      bn: 'থামুন। আগে যাচাই করা দরকার।',
      hi: 'रुकिए। पहले जांच जरूरी है।',
    },
    action: {
      en: 'Don’t tap any link in it. Open your bank app yourself, or call the number printed on your card. Ask family first.',
      bn: 'এই মেসেজে কিছু করবেন না। নিজে অফিসিয়াল অ্যাপ খুলুন, বা কার্ডের নম্বরে ফোন করুন। আগে পরিবারকে জিজ্ঞেস করুন।',
      hi: 'इस संदेश पर कुछ न करें। खुद आधिकारिक ऐप खोलें, या कार्ड पर दिए नंबर पर कॉल करें। पहले परिवार से पूछें।',
    },
  },
  green: {
    level: 'green',
    headline: {
      en: 'No known scam signs. Still check it yourself.',
      bn: 'পরিচিত প্রতারণার লক্ষণ নেই — তবু নিজে যাচাই করুন।',
      hi: 'जाने-पहचाने धोखाधड़ी के संकेत नहीं — फिर भी खुद जांच करें।',
    },
    action: {
      en: 'This does not promise the message is genuine. Never share OTP or PIN with anyone — bank, police, anybody.',
      bn: 'এটি কোনো গ্যারান্টি নয়। কেউ যাই বলুক, OTP বা PIN কখনো বলবেন না।',
      hi: 'यह कोई गारंटी नहीं है। कोई कुछ भी कहे, OTP या PIN कभी न बताएं।',
    },
  },
};

const SAY_THIS = {
  en: '“I won’t do this on a phone call. I’m hanging up and checking with my family.”',
  bn: '“আমি ফোনে এসব করব না। আমি ফোন কেটে নিজে যাচাই করব।”',
  hi: '“मुझे फोन पर यह नहीं करना है। फोन काटकर परिवार से पूछना है।”',
};

/* score is pattern strength from 0 to 100, not a probability of fraud.
   lang is the voice language; display text is English. */
function analyze(text, lang = 'en', opts = {}) {
  const L = ['en', 'bn', 'hi'].includes(lang) ? lang : 'en';
  const cats = detectCategories(text);
  const has = (id) => cats.includes(id);
  const isMeetingCode = /meeting code|class code|joining code/i.test(String(text)) && cats.length === 1;
  if (isMeetingCode) cats.splice(cats.indexOf('credential_ask'), 1);
  const isDeliveryOtp = has('credential_ask') && /delivery|parcel is in your hand|delivery agent/i.test(String(text)) && cats.length <= 2 && !has('secrecy_isolation') && !has('authority_threat');
  let level;
  if (isDeliveryOtp) {
    level = 'yellow';
  } else if (
    has('credential_ask') ||
    (has('guaranteed_return') && has('money_movement')) ||
    cats.length >= 3 ||
    (has('remote_access_link') && (has('money_movement') || has('credential_ask')))
  ) {
    level = 'red';
  } else if (cats.length === 2 || (cats.length === 1 && /https?:\/\/|www\.|\.in\b|\.com\b/.test(normalize(text)))) {
    level = 'yellow';
  } else if (cats.length === 1) {
    level = 'yellow';
  } else if (opts.kind === 'money' && /otp|money|upi|pay|টাকা|पैसे/i.test(String(text))) {
    level = 'yellow';
  } else {
    level = 'green';
  }
  const score = Math.min(100, cats.length * 28 + (has('credential_ask') ? 30 : 0));
  const reasons = cats.map((id) => {
    const cat = CATEGORIES.find((c) => c.id === id);
    return { rule: id, text: cat.label };
  });
  const v = VERDICTS[level];
  return {
    level,
    score,
    categories: cats,
    reasons,
    headline: v.headline.en,
    action: v.action.en,
    sayThis: SAY_THIS.en,
    voice: {
      lang: L,
      headline: v.headline[L],
      action: v.action[L],
      sayThis: SAY_THIS[L],
    },
    helpline: '1930',
    reportUrl: 'https://cybercrime.gov.in',
  };
}

module.exports = { analyze, detectCategories, redactDigits, CATEGORIES, VERDICTS };
