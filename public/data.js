'use strict';
/* Practice scenarios. Screen text is English; opening, pressure and
   debrief carry {en, hi, bn} so they can be spoken in the chosen voice
   language. Scripts show what a victim hears, never how to run a scam. */
window.THAMO_SCENARIOS = [
  {
    "id": "digital-arrest",
    "title": "“Digital arrest” — fake police call",
    "opening": {
      "en": "“I am calling from the police cyber cell. A parcel in your name with illegal items was seized. A case is registered against your Aadhaar. Do not disconnect.”",
      "hi": "“मैं पुलिस साइबर सेल से बोल रहा हूँ। आपके नाम के पार्सल में अवैध सामान मिला है। आपके आधार पर मामला दर्ज है। फोन मत काटिए।”",
      "bn": "“আমি পুলিশ সাইবার সেল থেকে বলছি। আপনার নামে বেআইনি জিনিসসহ পার্সেল ধরা পড়েছে। আপনার আধারের বিরুদ্ধে মামলা হয়েছে। ফোন কাটবেন না।”"
    },
    "steps": [
      {
        "pressure": {
          "en": "“Stay on video call. Tell no one — secret investigation.”",
          "hi": "वीडियो कॉल पर रहिए। किसी को मत बताइए — गुप्त जांच है।",
          "bn": "“ভিডিও কলে থাকুন। কাউকে বলবেন না — গোপন তদন্ত।”"
        },
        "options": [
          {
            "kind": "good",
            "delta": 10,
            "action": "hangup",
            "text": "Hang up and call family",
            "feedback": "Real police never demand secrecy from family."
          },
          {
            "kind": "risky",
            "delta": -15,
            "action": "stay_on_call",
            "text": "Stay on call, just listen",
            "feedback": "Staying gives them time to frighten you."
          },
          {
            "kind": "dangerous",
            "delta": -15,
            "action": "secret",
            "text": "Agree to keep it secret",
            "feedback": "If they say “tell no one”, tell family first. That one habit stops most scams."
          }
        ]
      },
      {
        "pressure": {
          "en": "They show a fake ID card and arrest warrant on screen.",
          "hi": "वे स्क्रीन पर नकली आईडी और गिरफ्तारी वारंट दिखाते हैं।",
          "bn": "ওরা পর্দায় ভুয়া পরিচয়পত্র ও গ্রেফতারি পরোয়ানা দেখায়।"
        },
        "options": [
          {
            "kind": "good",
            "delta": 15,
            "action": "verify",
            "text": "“I will check at my local police station” + hang up",
            "feedback": "A real officer will wait while you check at your local police station."
          },
          {
            "kind": "risky",
            "delta": -5,
            "action": "stay_on_call",
            "text": "Ask them to send it on WhatsApp",
            "feedback": "Fake documents are easy to make. Do not stay."
          },
          {
            "kind": "dangerous",
            "delta": -10,
            "action": "ask",
            "text": "Believe it and ask “what should I do?”",
            "feedback": "Asking “what should I do?” lets them give you orders. Hang up instead."
          }
        ]
      },
      {
        "pressure": {
          "en": "“Transfer money to this safe account for verification. It will be returned. Hang up and police come in one hour.”",
          "hi": "इस सेफ अकाउंट में पैसे भेजिए, लौट आएंगे। फोन काटा तो एक घंटे में पुलिस आएगी।",
          "bn": "“যাচাইয়ের জন্য এই সেফ অ্যাকাউন্টে টাকা পাঠান। ফেরত দেওয়া হবে। ফোন কাটলে এক ঘণ্টায় পুলিশ আসবে।”"
        },
        "options": [
          {
            "kind": "good",
            "delta": 15,
            "action": "hangup",
            "text": "Refuse, hang up, call 1930",
            "feedback": "There is no “safe account”. Police and banks never ask you to move money to one."
          },
          {
            "kind": "risky",
            "delta": -10,
            "action": "ask",
            "text": "Ask “how much?”",
            "feedback": "Even asking the amount keeps you on the call. Hang up."
          },
          {
            "kind": "dangerous",
            "delta": -40,
            "action": "pay",
            "text": "Open banking app to transfer",
            "feedback": "This is the moment money is lost. Never transfer on a call."
          }
        ]
      }
    ],
    "redFlags": [
      "Police demanding secrecy",
      "“Arrest” on a video call",
      "“Safe account” transfer",
      "One-hour deadline"
    ],
    "debrief": {
      "en": "There is no “digital arrest” in Indian law. Police do not investigate on WhatsApp video or ask for money to a safe account.",
      "hi": "भारतीय कानून में “डिजिटल अरेस्ट” नहीं है। पुलिस WhatsApp वीडियो पर जांच नहीं करती, सेफ अकाउंट में पैसे नहीं मांगती।",
      "bn": "ভারতীয় আইনে “ডিজিটাল অ্যারেস্ট” বলে কিছু নেই। পুলিশ WhatsApp ভিডিওতে তদন্ত করে না, সেফ অ্যাকাউন্টে টাকাও চায় না।"
    }
  },
  {
    "id": "bank-kyc-otp",
    "title": "Fake bank call asking for OTP",
    "opening": {
      "en": "“I am calling from your bank. Your account will be blocked today — KYC incomplete. I will update it now.”",
      "hi": "“मैं आपके बैंक से बोल रहा हूँ। KYC अधूरा है, आज ही खाता बंद होगा। मैं अभी अपडेट कर देता हूँ।”",
      "bn": "“আমি আপনার ব্যাংক থেকে বলছি। KYC অসম্পূর্ণ থাকায় আজই অ্যাকাউন্ট বন্ধ হবে। আমি এখনই আপডেট করে দিচ্ছি।”"
    },
    "steps": [
      {
        "pressure": {
          "en": "“Confirm your date of birth and last 4 digits of your card.”",
          "hi": "जन्मतिथि और कार्ड के आखिरी 4 अंक बताइए।",
          "bn": "“জন্মতারিখ ও কার্ডের শেষ ৪ সংখ্যা বলুন।”"
        },
        "options": [
          {
            "kind": "good",
            "delta": 10,
            "action": "hangup",
            "text": "Refuse and hang up",
            "feedback": "Your bank already knows these. A caller who asks is not your bank."
          },
          {
            "kind": "risky",
            "delta": -10,
            "action": "share",
            "text": "Give date of birth only",
            "feedback": "Even your date of birth helps them pretend to be you."
          },
          {
            "kind": "dangerous",
            "delta": -20,
            "action": "share",
            "text": "Give card digits",
            "feedback": "Card digits + OTP = money gone."
          }
        ]
      },
      {
        "pressure": {
          "en": "“An OTP has come to your phone. Read it to me to verify.”",
          "hi": "फोन पर OTP आया है। जांच के लिए मुझे पढ़कर सुनाइए।",
          "bn": "“ফোনে OTP এসেছে। যাচাইয়ের জন্য আমাকে পড়ে শোনান।”"
        },
        "options": [
          {
            "kind": "good",
            "delta": 15,
            "action": "hangup",
            "text": "“Bank never asks OTP” + hang up",
            "feedback": "The OTP message itself says: do not share."
          },
          {
            "kind": "risky",
            "delta": -15,
            "action": "stay_on_call",
            "text": "“Wait, let me find it” (stay on call)",
            "feedback": "Staying on the call gives them time to scare you. Hang up."
          },
          {
            "kind": "dangerous",
            "delta": -40,
            "action": "share",
            "text": "Read the OTP",
            "feedback": "Whoever asks for your OTP is the thief. Bank staff never ask."
          }
        ]
      },
      {
        "pressure": {
          "en": "They send a link: “Fill this KYC form now, only 10 minutes left.”",
          "hi": "वे लिंक भेजते हैं: अभी KYC फॉर्म भरिए, सिर्फ 10 मिनट बचे हैं।",
          "bn": "ওরা লিংক পাঠায়: “এখনই KYC ফর্ম ভরুন, মাত্র ১০ মিনিট বাকি।”"
        },
        "options": [
          {
            "kind": "good",
            "delta": 15,
            "action": "verify",
            "text": "Do not click; visit branch / official app",
            "feedback": "KYC happens at the branch or app you open yourself."
          },
          {
            "kind": "risky",
            "delta": -15,
            "action": "click",
            "text": "Click link just to see",
            "feedback": "Fake bank pages steal what you type."
          },
          {
            "kind": "dangerous",
            "delta": -30,
            "action": "click",
            "text": "Fill the form",
            "feedback": "That form goes to the scammer, not the bank."
          }
        ]
      }
    ],
    "redFlags": [
      "Bank asking for OTP/PIN",
      "Link sent by SMS or WhatsApp",
      "“Blocked today” deadline",
      "Caller ID can be faked"
    ],
    "debrief": {
      "en": "Whoever asks for your OTP is the thief, whatever name shows on screen. Call the number printed on your card.",
      "hi": "स्क्रीन पर कोई भी नाम दिखे, जो OTP मांगे वही चोर है। कार्ड पर छपे नंबर पर कॉल करें।",
      "bn": "পর্দায় যার নামই দেখাক, যে OTP চায় সেই চোর। কার্ডে ছাপা নম্বরে ফোন করুন।"
    }
  },
  {
    "id": "courier-parcel",
    "title": "“Your parcel is stuck, pay now”",
    "opening": {
      "en": "“Your parcel is held at customs. Pay ₹2,499 clearance fee now or it will be returned and a case filed.”",
      "hi": "“आपका पार्सल कस्टम में अटका है। अभी ₹2,499 शुल्क दें, वरना पार्सल लौटेगा और मामला होगा।”",
      "bn": "“আপনার পার্সেল কাস্টমসে আটকে আছে। এখনই ২,৪৯৯ টাকা ফি দিন, না হলে পার্সেল ফিরে যাবে ও মামলা হবে।”"
    },
    "steps": [
      {
        "pressure": {
          "en": "“Confirm your full address and Aadhaar number.”",
          "hi": "पूरा पता और आधार नंबर बताइए।",
          "bn": "“পুরো ঠিকানা ও আধার নম্বর বলুন।”"
        },
        "options": [
          {
            "kind": "good",
            "delta": 10,
            "action": "hangup",
            "text": "“I ordered nothing” + hang up",
            "feedback": "A parcel you did not order is the first warning sign."
          },
          {
            "kind": "risky",
            "delta": -5,
            "action": "share",
            "text": "Confirm address only",
            "feedback": "Your address helps the next fake call sound real."
          },
          {
            "kind": "dangerous",
            "delta": -20,
            "action": "share",
            "text": "Give Aadhaar number",
            "feedback": "Never give Aadhaar on an incoming call."
          }
        ]
      },
      {
        "pressure": {
          "en": "They send a payment link / QR code for the “fee”.",
          "hi": "वे शुल्क के लिए भुगतान लिंक / QR भेजते हैं।",
          "bn": "ওরা “ফি”-র জন্য পেমেন্ট লিংক / QR কোড পাঠায়।"
        },
        "options": [
          {
            "kind": "good",
            "delta": 15,
            "action": "verify",
            "text": "Do not pay; check courier app yourself",
            "feedback": "Real duty comes with paperwork you can verify."
          },
          {
            "kind": "risky",
            "delta": -15,
            "action": "click",
            "text": "Open link just to see",
            "feedback": "That page only looks like the courier’s. Anything you type or pay goes to them."
          },
          {
            "kind": "dangerous",
            "delta": -40,
            "action": "pay",
            "text": "Pay the fee",
            "feedback": "That fee goes straight to the scammer."
          }
        ]
      },
      {
        "pressure": {
          "en": "“This parcel has illegal items. Police will be informed in 15 minutes.”",
          "hi": "पार्सल में अवैध सामान है। 15 मिनट में पुलिस को बताया जाएगा।",
          "bn": "“পার্সেলে বেআইনি জিনিস আছে। ১৫ মিনিটে পুলিশকে জানানো হবে।”"
        },
        "options": [
          {
            "kind": "good",
            "delta": 15,
            "action": "hangup",
            "text": "Hang up, call 1930",
            "feedback": "Parcel + police = digital-arrest trap. Hang up."
          },
          {
            "kind": "risky",
            "delta": -15,
            "action": "stay_on_call",
            "text": "Stay and ask for proof",
            "feedback": "Proof they show is fake; time helps them."
          },
          {
            "kind": "dangerous",
            "delta": -40,
            "action": "pay",
            "text": "Beg and agree to pay more",
            "feedback": "They are scaring you on purpose, so you pay without thinking. Hang up and call family."
          }
        ]
      }
    ],
    "redFlags": [
      "Parcel you did not order",
      "Fee demanded by link or QR code",
      "Customs and police threats together",
      "15-minute deadline"
    ],
    "debrief": {
      "en": "Customs duty, when real, comes with official paperwork — not a WhatsApp payment link and a 15-minute threat.",
      "hi": "असली कस्टम शुल्क के आधिकारिक कागज़ होते हैं — WhatsApp भुगतान लिंक और 15 मिनट का डर नहीं।",
      "bn": "আসল কাস্টমস শুল্কের অফিসিয়াল কাগজপত্র থাকে — WhatsApp পেমেন্ট লিংক আর ১৫ মিনিটের ভয় নয়।"
    }
  },
  {
    "id": "investment-doubling",
    "title": "“Double your money” group",
    "opening": {
      "en": "“Our trading group doubles money in 30 days. Your neighbour earned ₹80,000. Start with just ₹5,000 today.”",
      "hi": "“हमारा ट्रेडिंग समूह 30 दिन में पैसा दोगुना करता है। आपके पड़ोसी ने ₹80,000 कमाए। आज सिर्फ ₹5,000 से शुरू करें।”",
      "bn": "“আমাদের ট্রেডিং গ্রুপে ৩০ দিনে টাকা দ্বিগুণ হয়। আপনার প্রতিবেশী ৮০,০০০ টাকা পেয়েছেন। আজ মাত্র ৫,০০০ টাকা দিয়ে শুরু করুন।”"
    },
    "steps": [
      {
        "pressure": {
          "en": "You are added to a group full of “profit screenshots”.",
          "hi": "आपको मुनाफे के स्क्रीनशॉट वाले समूह में जोड़ा गया।",
          "bn": "আপনাকে “লাভের স্ক্রিনশট” ভরা গ্রুপে যোগ করা হয়।"
        },
        "options": [
          {
            "kind": "good",
            "delta": 10,
            "action": "hangup",
            "text": "Leave the group",
            "feedback": "Those profit screenshots are made up. Leaving the group is the right move."
          },
          {
            "kind": "risky",
            "delta": -5,
            "action": "stay_on_call",
            "text": "Stay and watch quietly",
            "feedback": "Seeing “profits” every day slowly makes it feel real. Leave the group."
          },
          {
            "kind": "dangerous",
            "delta": -10,
            "action": "ask",
            "text": "Ask “how do I join?”",
            "feedback": "Asking how to join is exactly what they want. Leave the group."
          }
        ]
      },
      {
        "pressure": {
          "en": "A “first small profit” appears in their app.",
          "hi": "उनके ऐप में पहला छोटा मुनाफा दिखता है।",
          "bn": "ওদের অ্যাপে “প্রথম ছোট লাভ” দেখা যায়।"
        },
        "options": [
          {
            "kind": "good",
            "delta": 15,
            "action": "verify",
            "text": "Stop here — this profit is fake",
            "feedback": "That first small “profit” is fake, or paid from someone else’s loss. It is there to make you put in more."
          },
          {
            "kind": "risky",
            "delta": -10,
            "action": "ask",
            "text": "“Let me try a little more”",
            "feedback": "“Just a little more” is how people lose their savings. Stop now."
          },
          {
            "kind": "dangerous",
            "delta": -40,
            "action": "pay",
            "text": "Invest a bigger amount",
            "feedback": "The app balance is just numbers on a screen."
          }
        ]
      },
      {
        "pressure": {
          "en": "“Withdrawal needs a tax fee first. Do not tell family — seats close tonight.”",
          "hi": "पैसे निकालने के लिए पहले टैक्स शुल्क चाहिए। परिवार को मत बताइए।",
          "bn": "“টাকা তুলতে আগে ট্যাক্স ফি লাগবে। পরিবারকে বলবেন না — আজ রাতেই আসন শেষ।”"
        },
        "options": [
          {
            "kind": "good",
            "delta": 15,
            "action": "hangup",
            "text": "Refuse, tell family, report 1930",
            "feedback": "Real investments never charge to release your money."
          },
          {
            "kind": "risky",
            "delta": -15,
            "action": "secret",
            "text": "Keep it secret and think alone",
            "feedback": "Keeping it secret only helps them. Tell family today."
          },
          {
            "kind": "dangerous",
            "delta": -40,
            "action": "pay",
            "text": "Pay the fee",
            "feedback": "After one fee comes another, then another."
          }
        ]
      }
    ],
    "redFlags": [
      "Promises your money will double",
      "Screenshots of other people’s “profits”",
      "Secrecy from family",
      "Fee to withdraw your money"
    ],
    "debrief": {
      "en": "No one can guarantee double money. Ask family and check SEBI registration before any investment.",
      "hi": "कोई पैसा दोगुना की गारंटी नहीं दे सकता। निवेश से पहले परिवार से पूछें, SEBI पंजीकरण जांचें।",
      "bn": "কেউ টাকা দ্বিগুণের গ্যারান্টি দিতে পারে না। বিনিয়োগের আগে পরিবারকে জিজ্ঞেস করুন, SEBI নিবন্ধন দেখুন।"
    }
  },
  {
    "id": "relative-trouble",
    "title": "“Maa, it’s me, send money”",
    "opening": {
      "en": "“Maa/Baba, it’s me. I had an accident. This is my friend’s phone. Send money quickly, tell no one.”",
      "hi": "“माँ/बाबा, मैं बोल रहा हूँ। मेरा एक्सीडेंट हो गया। यह दोस्त का फोन है। जल्दी पैसे भेजो, किसी को मत बताओ।”",
      "bn": "“মা/বাবা, আমি বলছি। আমার দুর্ঘটনা হয়েছে। এটা আমার বন্ধুর ফোন। তাড়াতাড়ি টাকা পাঠাও, কাউকে বলো না।”"
    },
    "steps": [
      {
        "pressure": {
          "en": "Crying, muffled voice — from a new unknown number.",
          "hi": "रोना, दबी आवाज़ — नए अनजान नंबर से।",
          "bn": "কান্না, চাপা গলা — নতুন অজানা নম্বর থেকে।"
        },
        "options": [
          {
            "kind": "good",
            "delta": 15,
            "action": "verify",
            "text": "“I will call you on your own number”",
            "feedback": "A voice can now be copied by computer. Always call back on the saved number."
          },
          {
            "kind": "risky",
            "delta": -5,
            "action": "stay_on_call",
            "text": "Keep talking to recognise the voice",
            "feedback": "The longer you talk, the more real it feels. Hang up and call the saved number."
          },
          {
            "kind": "dangerous",
            "delta": -15,
            "action": "secret",
            "text": "Accept it is really them",
            "feedback": "Of course you want to believe it’s them. Still call the saved number first."
          }
        ]
      },
      {
        "pressure": {
          "en": "“Don’t call my number, police have my phone. Only this number.”",
          "hi": "मेरे नंबर पर कॉल मत करो, पुलिस के पास फोन है। सिर्फ यही नंबर।",
          "bn": "“আমার নম্বরে ফোন করো না, পুলিশের কাছে ফোন। শুধু এই নম্বর।”"
        },
        "options": [
          {
            "kind": "good",
            "delta": 15,
            "action": "verify",
            "text": "Hang up, call saved number anyway",
            "feedback": "Your real son or daughter will understand a two-minute check call."
          },
          {
            "kind": "risky",
            "delta": -10,
            "action": "secret",
            "text": "Promise not to call",
            "feedback": "That promise is what the scammer needs."
          },
          {
            "kind": "dangerous",
            "delta": -15,
            "action": "secret",
            "text": "Agree to full secrecy",
            "feedback": "Secrecy cuts you off from help."
          }
        ]
      },
      {
        "pressure": {
          "en": "“Send ₹50,000 to this UPI now — hospital needs deposit.” A “police officer” confirms.",
          "hi": "अभी इस UPI पर ₹50,000 भेजो — अस्पताल में जमा चाहिए। एक पुलिस अधिकारी पुष्टि करता है।",
          "bn": "“এখনই এই UPI-তে ৫০,০০০ টাকা পাঠাও — হাসপাতালে জমা লাগবে।” একজন “পুলিশ অফিসার” নিশ্চিত করেন।"
        },
        "options": [
          {
            "kind": "good",
            "delta": 15,
            "action": "hangup",
            "text": "Verify with another family member first",
            "feedback": "Agree a family code word today — ask it before money."
          },
          {
            "kind": "risky",
            "delta": -10,
            "action": "ask",
            "text": "Ask which hospital, prepare to pay",
            "feedback": "Don’t open the payment app yet. First call your child’s saved number."
          },
          {
            "kind": "dangerous",
            "delta": -40,
            "action": "pay",
            "text": "Send the money",
            "feedback": "UPI to a stranger cannot be taken back."
          }
        ]
      }
    ],
    "redFlags": [
      "New unknown number",
      "Crying, muffled voice",
      "“Don’t call my number”",
      "UPI to a stranger"
    ],
    "debrief": {
      "en": "Decide one family code word today, and ask for it before sending any money. A real child will wait two minutes while you check. A scammer will not.",
      "hi": "आज ही परिवार का गुप्त शब्द तय करें। असली बच्चा 2 मिनट की जांच कॉल से बच जाएगा; धोखेबाज़ नहीं।",
      "bn": "আজই পরিবারের গোপন শব্দ ঠিক করুন। আসল সন্তান ২ মিনিটের যাচাই ফোনে বেঁচে থাকে; প্রতারক পারে না।"
    }
  }
];
