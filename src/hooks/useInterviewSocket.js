'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const WS_BASE_RAW =
  process.env.NEXT_PUBLIC_WS_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:8000';
const WS_URL = WS_BASE_RAW
  .replace(/\/api\/?$/, '')
  .replace(/^http:/, 'ws:')
  .replace(/^https:/, 'wss:')
  .replace(/\/$/, '');

/**
 * Unlock the browser's AudioContext on first user gesture.
 * Must be called once from a click/touch handler.
 */
let _audioContextUnlocked = false;
export function unlockAudioContext() {
  if (_audioContextUnlocked) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume().then(() => {
      _audioContextUnlocked = true;
    });
    // Play a silent buffer to satisfy autoplay policy
    const buf = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start(0);
  } catch {
    _audioContextUnlocked = true; // not supported, proceed anyway
  }
}

/**
 * useInterviewSocket
 * Manages the WebSocket connection to the real-time interview consumer.
 *
 * Returns:
 *   connect(sessionId)  — open WS and start interview
 *   sendAudio(blob)     — send recorded audio blob
 *   sendText(text)      — send typed answer
 *   endInterview()      — send end signal
 *   status              — 'idle' | 'connecting' | 'active' | 'thinking' | 'speaking' | 'ended' | 'error'
 *   currentQuestion     — latest question text
 *   transcript          — [{role, text}]
 *   currentScore        — running score
 *   sttUnavailable      — true when STT fails, show text input
 *   audioQueue          — base64 mp3 strings to play
 *   shiftAudioQueue()   — pop first item from queue
 */
export default function useInterviewSocket() {
  const wsRef = useRef(null);
  const statusRef = useRef('idle');
  const lastConnectRef = useRef(0);
  const [status, setStatus] = useState('idle');
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [transcript, setTranscript] = useState([]);
  const [currentScore, setCurrentScore] = useState(0);
  const [sttUnavailable, setSttUnavailable] = useState(false);
  const [audioQueue, setAudioQueue] = useState([]);
  const [camFeedback, setCamFeedback] = useState('');

  const addTranscript = useCallback((role, text) => {
    setTranscript((prev) => [...prev, { role, text, id: Date.now() + Math.random() }]);
  }, []);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const shiftAudioQueue = useCallback(() => {
    setAudioQueue((prev) => {
      const newQueue = prev.slice(1);
      // If audio queue becomes empty and status is speaking, transition to active
      if (newQueue.length === 0 && statusRef.current === 'speaking') {
        console.log('Audio queue empty, transitioning from speaking to active');
        setStatus('active');
      }
      return newQueue;
    });
  }, []);

  // Transition from speaking to active when audio queue is empty
  useEffect(() => {
    if (status !== 'speaking' || audioQueue.length > 0) return;
    
    console.log('Audio queue empty, transitioning from speaking to active');
    setStatus('active');
  }, [status, audioQueue]);

  const connect = useCallback((sessionId) => {
    if (wsRef.current) {
      wsRef.current.__manualClose = true;
      wsRef.current.close();
    }

    setStatus('connecting');
    setTranscript([]);
    setSttUnavailable(false);
    lastConnectRef.current += 1;
    const connectId = lastConnectRef.current;

    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
    const url = `${WS_URL}/ws/interview/?token=${token || ''}`;
    console.log('Connecting to WebSocket:', url);
    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onopen = () => {
      if (connectId !== lastConnectRef.current) return;
      console.log('WebSocket connected, sending start message');
      setStatus('connecting');
      ws.send(JSON.stringify({ type: 'start', session_id: sessionId }));
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        console.log('WS message received:', msg.type);

        switch (msg.type) {
          case 'thinking':
            setStatus('thinking');
            break;

          case 'question':
            setCurrentQuestion(msg.text);
            addTranscript('interviewer', msg.text);
            if (msg.audio) {
              setAudioQueue((prev) => [...prev, msg.audio]);
              setStatus('speaking');
            } else {
              // ElevenLabs TTS unavailable — use browser's built-in speech synthesis as fallback
              console.warn('No ElevenLabs audio received, using browser TTS fallback');
              if (typeof window !== 'undefined' && window.speechSynthesis) {
                window.speechSynthesis.cancel();
                const utter = new SpeechSynthesisUtterance(msg.text);
                utter.rate = 0.95;
                utter.pitch = 1.0;
                utter.volume = 1.0;
                // Pick a natural voice if available
                const voices = window.speechSynthesis.getVoices();
                const preferred = voices.find(v => v.lang.startsWith('en') && v.localService) || voices[0];
                if (preferred) utter.voice = preferred;
                setStatus('speaking');
                utter.onend = () => setStatus('active');
                utter.onerror = () => setStatus('active');
                window.speechSynthesis.speak(utter);
              } else {
                setStatus('active');
              }
            }
            if (msg.current_score != null) setCurrentScore(msg.current_score);
            break;

          case 'transcript':
            addTranscript('candidate', msg.text);
            setStatus('active');
            break;

          case 'transcript_empty':
            // Empty audio (silence / too short) — just go back to listening
            console.log('Empty transcription, returning to active');
            setStatus('active');
            break;

          case 'stt_unavailable':
            // Only triggered on hard auth failure — switch to text input permanently
            setSttUnavailable(true);
            setStatus('active');
            break;

          case 'cam_feedback':
            // Visual warning only — must not change status or play audio (keeps hold-to-speak working)
            if (msg.text) {
              setCamFeedback(msg.text);
              setTimeout(() => {
                setCamFeedback('');
              }, 6000);
            }
            break;

          case 'ended':
            setStatus('ended');
            if (msg.score != null) setCurrentScore(msg.score);
            break;

          case 'error':
            console.error('Interview WS error:', msg.message);
            setStatus('error');
            break;

          default:
            break;
        }
      } catch (e) {
        console.error('WS parse error', e);
      }
    };

    ws.onerror = (error) => {
      if (ws.__manualClose) return;
      console.error('WebSocket error:', error);
      setStatus('error');
    };
    
    ws.onclose = (event) => {
      if (ws.__manualClose) return;
      console.log('WebSocket closed:', event.code, event.reason);
      if (statusRef.current !== 'ended') setStatus('idle');
    };
  }, [addTranscript]);

  const sendAudio = useCallback((blob) => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
    setStatus('thinking');
    blob.arrayBuffer().then((buf) => {
      wsRef.current.send(buf);
    });
  }, []);

  const sendText = useCallback((text) => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
    setStatus('thinking');
    wsRef.current.send(JSON.stringify({ type: 'text', text }));
  }, []);

  const sendCamFrame = useCallback((image) => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
    wsRef.current.send(JSON.stringify({ type: 'cam_frame', image }));
  }, []);

  const endInterview = useCallback(() => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
    wsRef.current.send(JSON.stringify({ type: 'end' }));
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (wsRef.current) {
        wsRef.current.__manualClose = true;
      }
      wsRef.current?.close();
    };
  }, []);

  return {
    connect,
    sendAudio,
    sendText,
    endInterview,
    status,
    currentQuestion,
    transcript,
    currentScore,
    sttUnavailable,
    audioQueue,
    shiftAudioQueue,
    camFeedback,
    setCamFeedback,
    sendCamFrame,
    unlockAudioContext,
  };
}
