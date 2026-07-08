const LABELS = {
  en: {
    idle: 'Ready',
    listening: 'Your turn',
    speaking: 'Speaking',
    thinking: 'One moment…',
    connecting: 'Connecting…',
    active: 'Live',
    ended: 'Ended',
    error: 'Error',
  },
  bn: {
    idle: 'প্রস্তুত',
    listening: 'আপনার পালা',
    speaking: 'কথা বলছি',
    thinking: 'এক মুহূর্ত…',
    connecting: 'সংযোগ হচ্ছে…',
    active: 'লাইভ',
    ended: 'শেষ',
    error: 'ত্রুটি',
  },
};

export function getInterviewStateLabel(state, language = 'en') {
  const lang = language === 'bn' ? 'bn' : 'en';
  return LABELS[lang][state] || LABELS.en[state] || state;
}
