import { create } from 'zustand';

const useInterviewStore = create((set, get) => ({
  sessionId: null,
  status: 'idle',
  aiState: 'idle',
  isMuted: false,
  isCameraOn: true,
  isRecording: false,
  timerSeconds: 0,
  networkQuality: 'excellent',
  currentQuestion: '',
  score: 0,
  transcript: [],
  confidence: 72,

  setSessionId: (id) => set({ sessionId: id }),
  setStatus: (status) => set({ status }),
  setAiState: (aiState) => set({ aiState }),
  toggleMute: () => set((s) => ({ isMuted: !s.isMuted })),
  toggleCamera: () => set((s) => ({ isCameraOn: !s.isCameraOn })),
  setRecording: (isRecording) => set({ isRecording }),
  tickTimer: () => set((s) => ({ timerSeconds: s.timerSeconds + 1 })),
  setNetworkQuality: (networkQuality) => set({ networkQuality }),
  setCurrentQuestion: (currentQuestion) => set({ currentQuestion }),
  setScore: (score) => set({ score }),
  addTranscript: (message) =>
    set((s) => ({
      transcript: [...s.transcript, { ...message, id: crypto.randomUUID(), ts: Date.now() }],
    })),
  appendStreamingText: (role, chunk) => {
    const { transcript } = get();
    const last = transcript[transcript.length - 1];
    if (last?.role === role && last?.streaming) {
      const updated = [...transcript];
      updated[updated.length - 1] = { ...last, text: last.text + chunk };
      set({ transcript: updated });
    } else {
      set({
        transcript: [
          ...transcript,
          { id: crypto.randomUUID(), role, text: chunk, streaming: true, ts: Date.now() },
        ],
      });
    }
  },
  finalizeStreaming: () => {
    const { transcript } = get();
    const last = transcript[transcript.length - 1];
    if (last?.streaming) {
      const updated = [...transcript];
      updated[updated.length - 1] = { ...last, streaming: false };
      set({ transcript: updated });
    }
  },
  reset: () =>
    set({
      sessionId: null,
      status: 'idle',
      aiState: 'idle',
      isMuted: false,
      isCameraOn: true,
      isRecording: false,
      timerSeconds: 0,
      transcript: [],
      currentQuestion: '',
      score: 0,
    }),
}));

export default useInterviewStore;
