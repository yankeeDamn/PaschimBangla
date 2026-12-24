// Plain-language content for the citizen app. Each pair is [English, Bangla].
export type Pair = readonly [en: string, bn: string];

export const districtNamesBn: Record<string, string> = {
  "Alipurduar": "আলিপুরদুয়ার",
  "Bankura": "বাঁকুড়া",
  "Birbhum": "বীরভূম",
  "Cooch Behar": "কোচবিহার",
  "Dakshin Dinajpur": "দক্ষিণ দিনাজপুর",
  "Darjeeling": "দার্জিলিং",
  "Hooghly": "হুগলি",
  "Howrah": "হাওড়া",
  "Jalpaiguri": "জলপাইগুড়ি",
  "Jhargram": "ঝাড়গ্রাম",
  "Kalimpong": "কালিম্পং",
  "Kolkata": "কলকাতা",
  "Malda": "মালদা",
  "Murshidabad": "মুর্শিদাবাদ",
  "Nadia": "নদিয়া",
  "North 24 Parganas": "উত্তর ২৪ পরগনা",
  "Paschim Bardhaman": "পশ্চিম বর্ধমান",
  "Paschim Medinipur": "পশ্চিম মেদিনীপুর",
  "Purba Bardhaman": "পূর্ব বর্ধমান",
  "Purba Medinipur": "পূর্ব মেদিনীপুর",
  "Purulia": "পুরুলিয়া",
  "South 24 Parganas": "দক্ষিণ ২৪ পরগনা",
  "Uttar Dinajpur": "উত্তর দিনাজপুর",
};

export const issues: readonly { title: Pair; documents: readonly Pair[]; steps: readonly Pair[]; link: string }[] = [
  {"title": ["Local civic problem", "রাস্তা, জল, আলো, আবর্জনা"], "documents": [["Exact place and landmark", "সঠিক জায়গা ও কাছের চিহ্ন"], ["Photo of the problem", "সমস্যার ছবি"]], "steps": [["Note the place and date", "জায়গা ও তারিখ লিখে রাখুন"], ["Submit to your municipality or panchayat", "পুরসভা বা পঞ্চায়েত অফিসে জমা দিন"], ["Keep the receipt number", "রসিদ নম্বর রাখুন"]], "link": ""},
  {"title": ["Police GD / FIR", "থানায় জিডি / এফআইআর"], "documents": [["Date, time and place", "তারিখ, সময় ও স্থান"], ["Any evidence you have", "যা প্রমাণ আছে"]], "steps": [["Call 112 if anyone is in danger", "কেউ বিপদে থাকলে ১১২ নম্বরে ফোন করুন"], ["Report at a police station", "থানায় ঘটনা জানান"], ["Keep the GD number or free FIR copy", "জিডি নম্বর বা এফআইআরের বিনামূল্যের কপি রাখুন"], ["Follow up with the officer", "তদন্তকারী অফিসারের সঙ্গে যোগাযোগ রাখুন"]], "link": "https://112.gov.in/"},
  {"title": ["Online money fraud", "অনলাইন আর্থিক প্রতারণা"], "documents": [["Transaction ID or UTR", "ট্রানজ্যাকশন আইডি বা UTR"], ["Amount, date and bank", "টাকার অঙ্ক, তারিখ ও ব্যাঙ্ক"], ["Screenshots", "স্ক্রিনশট"]], "steps": [["Call 1930 and your bank now", "এখনই ১৯৩০ এবং ব্যাঙ্কে ফোন করুন"], ["File on the cyber crime portal", "সাইবার ক্রাইম পোর্টালে অভিযোগ করুন"], ["Save the reference. Never share OTP or PIN", "রেফারেন্স রাখুন। OTP বা PIN কাউকে দেবেন না"]], "link": "https://cybercrime.gov.in/"},
  {"title": ["Lost mobile", "হারানো মোবাইল"], "documents": [["IMEI number", "IMEI নম্বর"], ["Police report copy", "পুলিশ রিপোর্টের কপি"], ["ID proof", "পরিচয়পত্র"]], "steps": [["Report the loss to police", "থানায় হারানোর কথা জানান"], ["Get a duplicate SIM", "ডুপ্লিকেট সিম নিন"], ["Request IMEI block on CEIR", "CEIR-এ IMEI ব্লকের আবেদন করুন"]], "link": "https://www.ceir.gov.in/"},
  {"title": ["Right to Information", "তথ্যের অধিকার (RTI)"], "documents": [["Which records you need", "কোন তথ্য চান"], ["Department name", "দপ্তরের নাম"], ["Fee receipt or exemption proof", "ফি-র রসিদ বা ছাড়ের প্রমাণ"]], "steps": [["Find the right authority", "সঠিক দপ্তর খুঁজুন"], ["File and pay the fee", "আবেদন ও ফি জমা দিন"], ["Wait up to 30 days, then appeal", "৩০ দিন অপেক্ষা করুন, তারপর আপিল করুন"]], "link": "https://rtionline.wb.gov.in/aspx/index.aspx"},
];

export const services: readonly { title: Pair; detail: Pair; link: string }[] = [
  {"title": ["e-District certificates", "ই-ডিস্ট্রিক্ট সার্টিফিকেট"], "detail": ["Caste, income, residence and more", "জাতি, আয়, বাসস্থান ও অন্যান্য"], "link": "https://edistrict.wb.gov.in/"},
  {"title": ["Land records", "জমির রেকর্ড"], "detail": ["Banglarbhumi portal", "বাংলারভূমি পোর্টাল"], "link": "https://banglarbhumi.gov.in/"},
  {"title": ["RTI online", "অনলাইন RTI"], "detail": ["Ask a department for records", "দপ্তরের কাছে তথ্য চান"], "link": "https://rtionline.wb.gov.in/aspx/index.aspx"},
  {"title": ["Cyber crime portal", "সাইবার ক্রাইম পোর্টাল"], "detail": ["Report online fraud", "অনলাইন প্রতারণা জানান"], "link": "https://cybercrime.gov.in/"},
  {"title": ["Block a lost phone", "হারানো ফোন ব্লক"], "detail": ["CEIR", "CEIR"], "link": "https://www.ceir.gov.in/"},
  {"title": ["Legal aid", "আইনি সহায়তা"], "detail": ["Apply or call 15100", "আবেদন করুন বা ১৫১০০"], "link": "https://scourtapp.nic.in/lsams/nologin/applicationFiling.action?requestLocale=en"},
];

export const helplines: readonly { number: string; label: Pair }[] = [
  {"number": "112", "label": ["Police, fire, ambulance", "পুলিশ, দমকল, অ্যাম্বুলেন্স"]},
  {"number": "1930", "label": ["Online money fraud", "অনলাইন আর্থিক প্রতারণা"]},
  {"number": "1091", "label": ["Women's helpline", "মহিলা হেল্পলাইন"]},
  {"number": "100", "label": ["Police", "পুলিশ"]},
  {"number": "15100", "label": ["Free legal aid", "বিনামূল্যে আইনি সহায়তা"]},
];

export const safetyTips: readonly { title: Pair; detail: Pair }[] = [
  { title: ["Never share your OTP or PIN", "OTP বা PIN কাউকে দেবেন না"], detail: ["A caller who asks for it may be a fraudster.", "ফোনে কেউ চাইলে তা প্রতারণা হতে পারে।"] },
  { title: ["Lost money online? Call 1930", "অনলাইনে টাকা গেছে? ১৯৩০-এ ফোন করুন"], detail: ["Call your bank too, as soon as you can.", "দ্রুত ব্যাঙ্কেও ফোন করুন।"] },
  { title: ["Keep every reference number", "সব রেফারেন্স নম্বর রেখে দিন"], detail: ["You need it to follow up on a complaint.", "অভিযোগের খোঁজ নিতে এটি লাগবে।"] },
];
