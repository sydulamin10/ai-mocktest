'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import AIAvatar from '@/components/Interview/AIAvatar';
import TranscriptPanel from '@/components/Interview/TranscriptPanel';
import InterviewControls from '@/components/Interview/InterviewControls';
import NetworkIndicator from '@/components/Interview/NetworkIndicator';
import InterviewTimer from '@/components/Interview/InterviewTimer';
import AIStateIndicator from '@/components/Interview/AIStateIndicator';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import useInterviewSocket, { unlockAudioContext } from '@/hooks/useInterviewSocket';
import api from '@/services/api';
import { cn } from '@/lib/utils';
import { getInterviewStateLabel } from '@/lib/interviewStateLabels';

export default function InterviewRoomPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = params.id;
  const interviewType = searchParams.get('type') || 'technical';
  const language = searchParams.get('lang') || 'en';
  const isBengali = language === 'bn';

  const videoRef = useRef(null);
  const audioRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const speechRecognitionRef = useRef(null);    // Web Speech API instance
  const speechFinalRef = useRef('');            // accumulates final results during hold
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState(''); // interim text while holding mic
  const [typedAnswer, setTypedAnswer] = useState('');
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [browserSTTSupported] = useState(
    () => typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)
  );

  // Unlock audio context on first user gesture (required by browsers to allow autoplay)
  const handleUnlockAudio = useCallback(() => {
    if (audioUnlocked) return;
    unlockAudioContext();
    setAudioUnlocked(true);
  }, [audioUnlocked]);

  const {
    connect,
    sendAudio,
    sendText,
    endInterview: wsEnd,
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
  } = useInterviewSocket();

  // Connect WebSocket on mount — also pre-unlock audio context
  useEffect(() => {
    if (!sessionId) return;
    // Unlock audio immediately (page was navigated to via user click = valid gesture)
    unlockAudioContext();
    const connectTimer = window.setTimeout(() => {
      connect(sessionId);
    }, 0);

    return () => {
      window.clearTimeout(connectTimer);
    };
  }, [sessionId, connect]);

  // Play audio queue sequentially — with autoplay policy handling
  useEffect(() => {
    if (audioQueue.length === 0 || !audioRef.current) return;
    
    const b64 = audioQueue[0];
    if (!b64) {
      console.log('Audio queue item is empty, shifting');
      shiftAudioQueue();
      return;
    }

    console.log('Setting up audio playback, queue length:', audioQueue.length);
    try {
      const audio = audioRef.current;
      audio.src = `data:audio/mpeg;base64,${b64}`;
      
      let audioTimeout;
      let isHandled = false;
      
      const handleAudioEnd = () => {
        if (isHandled) return;
        isHandled = true;
        clearTimeout(audioTimeout);
        console.log('Audio playback ended, shifting queue');
        shiftAudioQueue();
      };
      
      const handleAudioError = (error) => {
        if (isHandled) return;
        isHandled = true;
        clearTimeout(audioTimeout);
        console.error('Audio playback error:', error);
        shiftAudioQueue();
      };
      
      audio.onended = handleAudioEnd;
      audio.onerror = handleAudioError;
      
      const attemptPlay = () => {
        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              console.log('Audio playback started successfully');
              audioTimeout = setTimeout(() => {
                console.warn('Audio playback timeout, forcing end');
                handleAudioEnd();
              }, 60000);
            })
            .catch((err) => {
              if (err.name === 'NotAllowedError') {
                // Browser blocked autoplay — set up one-time listener on any user action
                console.warn('Autoplay blocked. Waiting for user gesture to play audio...');
                const resumePlay = () => {
                  document.removeEventListener('click', resumePlay);
                  document.removeEventListener('keydown', resumePlay);
                  document.removeEventListener('touchstart', resumePlay);
                  unlockAudioContext();
                  audio.play().catch((e) => {
                    console.error('Audio play after gesture failed:', e);
                    handleAudioError(e);
                  });
                };
                document.addEventListener('click', resumePlay, { once: true });
                document.addEventListener('keydown', resumePlay, { once: true });
                document.addEventListener('touchstart', resumePlay, { once: true });
              } else {
                console.error('Audio play promise rejected:', err);
                handleAudioError(err);
              }
            });
        }
      };

      attemptPlay();
    } catch (err) {
      console.error('Audio setup error:', err);
      shiftAudioQueue();
    }
  }, [audioQueue, shiftAudioQueue]);

  // Camera
  useEffect(() => {
    let active = true;
    let stream;
    if (isCameraOn) {
      navigator.mediaDevices
        .getUserMedia({ video: true, audio: false })
        .then((s) => {
          if (!active) {
            s.getTracks().forEach((t) => t.stop());
            return;
          }
          stream = s;
          if (videoRef.current) {
            videoRef.current.srcObject = s;
          }
          setCameraError(null);
        })
        .catch((err) => {
          if (active) {
            console.warn("Camera access unavailable:", err);
            setCameraError(err.name === 'NotAllowedError' ? 'Permission denied' : err.message || String(err));
          }
        });
    }
    return () => {
      active = false;
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [isCameraOn]);

  // Capture snapshot helper
  const captureFrame = useCallback(() => {
    if (!videoRef.current || !isCameraOn) return null;
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 320;
      canvas.height = 240;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL('image/jpeg', 0.6); // 60% quality jpeg
      }
    } catch (err) {
      console.warn('Frame capture error:', err);
    }
    return null;
  }, [isCameraOn]);

  // Periodic Camera alignment check
  useEffect(() => {
    if (status !== 'active' && status !== 'thinking' && status !== 'speaking') return;
    if (!isCameraOn || isPaused) return;

    // Run the initial check after 5 seconds, then check every 15 seconds
    const initialCheck = setTimeout(() => {
      const frame = captureFrame();
      if (frame) {
        sendCamFrame(frame);
      }
    }, 5000);

    const checkInterval = setInterval(() => {
      const frame = captureFrame();
      if (frame) {
        sendCamFrame(frame);
      }
    }, 15000);

    return () => {
      clearTimeout(initialCheck);
      clearInterval(checkInterval);
    };
  }, [status, isCameraOn, isPaused, captureFrame, sendCamFrame]);

  // Timer
  useEffect(() => {
    if (status !== 'active' && status !== 'thinking' && status !== 'speaking') return;
    if (isPaused) return;
    const t = setInterval(() => setTimerSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [status, isPaused]);

  // Redirect when ended
  useEffect(() => {
    if (status !== 'ended') return;
    const finish = async () => {
      try {
        await api.post(`/interviews/sessions/${sessionId}/end/`, {});
        await api.post(`/interviews/sessions/${sessionId}/generate_feedback/`, {});
      } catch {}
      router.push(`/feedback/${sessionId}`);
    };
    finish();
  }, [status, sessionId, router]);

  // Recording - Hold to talk
  const startRecording = async () => {
    handleUnlockAudio(); // ensure audio is unlocked before recording
    if (isRecording) return;
    // If AI is still speaking, stop it so we can listen to the user
    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
      audioRef.current.src = '';
      shiftAudioQueue();
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        if (blob.size > 500) sendAudio(blob);
      };

      recorder.start();
      setIsRecording(true);
    } catch {
      alert(isBengali ? 'মাইক্রোফোন অ্যাক্সেস অস্বীকৃত।' : 'Microphone access denied.');
    }
  };

  const stopRecording = () => {
    if (!isRecording) return;
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  };

  const handleSubmitText = () => {
    if (!typedAnswer.trim()) return;
    sendText(typedAnswer.trim());
    setTypedAnswer('');
  };

  const handleEnd = async () => {
    wsEnd();
  };

  // Derive AI avatar state from WS status
  const aiState =
    status === 'thinking' || status === 'connecting' ? 'thinking' :
    status === 'speaking' ? 'speaking' :
    status === 'active' ? 'listening' : 'idle';

  const canInteract = (status === 'active' || status === 'speaking') && !isPaused;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background lg:left-64">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-border glass px-4 py-3">
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="capitalize">{interviewType}</Badge>
          {isBengali && <Badge variant="outline">🇧🇩 বাংলা</Badge>}
          <AIStateIndicator state={aiState} language={language} />
          {currentScore > 0 && (
            <span className="text-sm text-accent font-medium">
              {isBengali ? `স্কোর ${currentScore.toFixed(1)}` : `Score ${currentScore.toFixed(1)}`}
            </span>
          )}
        </div>
        <InterviewTimer seconds={timerSeconds} onTick={() => {}} running={false} />
        <Badge variant={status === 'active' || status === 'thinking' || status === 'speaking' ? 'success' : 'secondary'}>
          {getInterviewStateLabel(status === 'active' ? 'active' : status, language)}
        </Badge>
      </header>

      {/* Error banner */}
      {status === 'error' && (
        <p className="bg-destructive/10 text-destructive text-center text-sm py-2 px-4">
          {isBengali ? 'সংযোগ ব্যর্থ হয়েছে। পেজ রিফ্রেশ করুন।' : 'Connection failed. Please refresh.'}
        </p>
      )}

      {/* Main area */}
      <div className="flex-1 grid grid-cols-1 grid-rows-[1fr_auto] lg:grid-cols-[1fr_380px] lg:grid-rows-1 gap-4 p-4 min-h-0">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-h-0">
          {/* AI panel */}
          <Card className="relative flex items-center justify-center p-6 min-h-[240px]">
            <AIAvatar state={aiState} language={language} />
            {currentQuestion && (
              <p className="absolute bottom-4 left-4 right-4 text-center text-sm text-muted-foreground line-clamp-3">
                {currentQuestion}
              </p>
            )}
          </Card>

          {/* Camera */}
          <Card className={cn('relative overflow-hidden min-h-[200px]', !isCameraOn && 'bg-muted')}>
            {isCameraOn ? (
              <>
                <video ref={videoRef} autoPlay playsInline muted className="h-full w-full object-cover mirror" />
                {camFeedback && (
                  <div className="absolute top-2 left-2 right-2 bg-destructive/90 text-white text-xs font-semibold px-3 py-2 rounded-lg shadow-md flex items-center justify-between z-10">
                    <span>{camFeedback}</span>
                    <button type="button" onClick={() => setCamFeedback('')} className="ml-2 font-bold hover:text-gray-200">×</button>
                  </div>
                )}
                {cameraError && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-muted/90 p-4 text-center">
                    <p className="text-sm font-semibold text-destructive">Camera Error</p>
                    <p className="text-xs text-muted-foreground mt-1">{cameraError}</p>
                    <p className="text-xs text-muted-foreground mt-2 font-medium text-primary">
                      Please allow camera access in your browser.
                    </p>
                  </div>
                )}
              </>
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground">
                {isBengali ? 'ক্যামেরা বন্ধ' : 'Camera off'}
              </div>
            )}
          </Card>
        </div>

        <TranscriptPanel messages={transcript} className="min-h-[280px] lg:min-h-0" />
      </div>

      {/* Footer controls */}
      <footer className="p-4 flex flex-col items-center gap-3">
        {sttUnavailable ? (
          /* Text input fallback */
          <div className="w-full max-w-2xl flex flex-col gap-2">
            <p className="text-xs text-center text-yellow-600 bg-yellow-50 border border-yellow-200 rounded-lg px-3 py-2">
              {isBengali
                ? '⚠ ভয়েস ট্রান্সক্রিপশন অনুপলব্ধ। নিচে আপনার উত্তর টাইপ করুন।'
                : '⚠ Voice transcription unavailable. Type your answer below.'}
            </p>
            <div className="flex gap-2">
              <textarea
                className="flex-1 rounded-xl border border-border bg-muted/50 px-4 py-3 text-sm resize-none focus-visible:ring-2 focus-visible:ring-accent"
                rows={3}
                placeholder={isBengali ? 'এখানে আপনার উত্তর লিখুন…' : 'Type your answer here…'}
                value={typedAnswer}
                onChange={(e) => setTypedAnswer(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleSubmitText(); }}
                disabled={!canInteract && status !== 'active'}
              />
              <button
                type="button"
                onClick={handleSubmitText}
                disabled={!typedAnswer.trim() || status === 'thinking'}
                className="rounded-xl px-6 py-3 font-semibold bg-primary text-primary-foreground disabled:opacity-50"
              >
                {isBengali ? 'জমা দিন' : 'Submit'}
              </button>
            </div>
            <p className="text-xs text-center text-muted-foreground">
              {isBengali ? 'Ctrl+Enter দিয়ে জমা দিন' : 'Ctrl+Enter to submit'}
            </p>
          </div>
        ) : (
          <button
            type="button"
            onMouseDown={startRecording}
            onMouseUp={stopRecording}
            onMouseLeave={stopRecording}
            onTouchStart={startRecording}
            onTouchEnd={stopRecording}
            disabled={!canInteract || status === 'thinking'}
            className={cn(
              'rounded-full px-8 py-3 font-semibold transition-all select-none',
              isRecording
                ? 'bg-destructive text-white animate-pulse'
                : 'bg-primary text-primary-foreground disabled:opacity-50'
            )}
          >
            {isRecording
              ? (isBengali ? '⏹ কথা বলছেন...' : '⏹ Speaking...')
              : (isBengali ? '🎤 ধরে রাখুন ও কথা বলুন' : '🎤 Hold to speak')}
          </button>
        )}

        <InterviewControls
          isMuted={isMuted}
          isCameraOn={isCameraOn}
          isPaused={isPaused}
          onToggleMute={() => setIsMuted((m) => !m)}
          onToggleCamera={() => setIsCameraOn((c) => !c)}
          onTogglePause={() => setIsPaused((p) => !p)}
          onEnd={handleEnd}
        />
      </footer>

      <audio ref={audioRef} className="hidden" />
      <style jsx global>{`.mirror { transform: scaleX(-1); }`}</style>
    </div>
  );
}
