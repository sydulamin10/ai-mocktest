const RESUME_KEY = 'interview_resume_data';
const JD_KEY = 'interview_jd_data';

export function saveResumeContext(data) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(RESUME_KEY, JSON.stringify(data));
}

export function getResumeContext() {
  if (typeof window === 'undefined') return {};
  try {
    return JSON.parse(localStorage.getItem(RESUME_KEY) || '{}');
  } catch {
    return {};
  }
}

export function saveJdContext(data) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(JD_KEY, JSON.stringify(data));
}

export function getJdContext() {
  if (typeof window === 'undefined') return {};
  try {
    return JSON.parse(localStorage.getItem(JD_KEY) || '{}');
  } catch {
    return {};
  }
}

export function clearResumeContext() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(RESUME_KEY);
}

export function clearJdContext() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(JD_KEY);
}

export function mapInterviewType(frontendType) {
  const map = {
    technical: 'technical',
    behavioral: 'behavioral',
    'system-design': 'system_design',
    hr: 'hr',
  };
  return map[frontendType] || 'technical';
}

export function playBase64Audio(audioRef, audioBase64) {
  if (!audioRef?.current || !audioBase64) return Promise.resolve();
  audioRef.current.src = `data:audio/mpeg;base64,${audioBase64}`;
  return audioRef.current.play().catch(() => {});
}
