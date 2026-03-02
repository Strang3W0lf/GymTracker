import React, { useState, useEffect, useRef } from 'react';
import { Timer, Play, Pause, RotateCcw } from 'lucide-react';
import { Modal } from './Modal';

export function RestTimer() {
  const [isOpen, setIsOpen] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [duration, setDuration] = useState(90);
  const endTimeRef = useRef<number | null>(null);
  const workerRef = useRef<Worker | null>(null);
  const silentAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Create a silent audio element to keep the browser active in the background
    // This is a minimal valid WAV file
    const audio = new Audio("data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA");
    audio.loop = true;
    silentAudioRef.current = audio;

    // Create a Web Worker to handle the timer interval reliably in the background
    const workerCode = `
      let timerId = null;
      self.onmessage = function(e) {
        if (e.data === 'start') {
          if (timerId) clearInterval(timerId);
          timerId = setInterval(() => self.postMessage('tick'), 100);
        } else if (e.data === 'stop') {
          if (timerId) clearInterval(timerId);
          timerId = null;
        }
      };
    `;
    const blob = new Blob([workerCode], { type: 'application/javascript' });
    const worker = new Worker(URL.createObjectURL(blob));
    workerRef.current = worker;

    return () => {
      audio.pause();
      audio.src = "";
      worker.terminate();
    };
  }, []);

  const playBeep = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      
      const ctx = new AudioContext();
      
      // Play 3 short beeps
      for (let i = 0; i < 3; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, ctx.currentTime + i * 0.25); // A5 note
        
        gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.25);
        gain.gain.linearRampToValueAtTime(0.5, ctx.currentTime + i * 0.25 + 0.05);
        gain.gain.linearRampToValueAtTime(0, ctx.currentTime + i * 0.25 + 0.2);
        
        osc.start(ctx.currentTime + i * 0.25);
        osc.stop(ctx.currentTime + i * 0.25 + 0.2);
      }
    } catch (e) {
      console.error("Audio play failed", e);
    }
  };

  useEffect(() => {
    if (isActive && endTimeRef.current && workerRef.current) {
      // Start background keep-alive
      silentAudioRef.current?.play().catch(e => console.log("Silent audio play failed:", e));
      
      workerRef.current.onmessage = () => {
        const now = Date.now();
        const remaining = Math.max(0, Math.ceil((endTimeRef.current! - now) / 1000));
        setTimeLeft(remaining);

        if (remaining === 0) {
          setIsActive(false);
          endTimeRef.current = null;
          workerRef.current?.postMessage('stop');
          silentAudioRef.current?.pause();
          playBeep();
          if ('vibrate' in navigator) {
            navigator.vibrate([500, 200, 500, 200, 500]);
          }
        }
      };
      
      workerRef.current.postMessage('start');
    } else {
      workerRef.current?.postMessage('stop');
      silentAudioRef.current?.pause();
    }
    
    return () => {
      workerRef.current?.postMessage('stop');
    };
  }, [isActive]);

  // Listen for custom event to start timer automatically
  useEffect(() => {
    const handleStartTimer = (e: Event) => {
      const customEvent = e as CustomEvent<{ seconds: number }>;
      startTimer(customEvent.detail.seconds);
    };
    window.addEventListener('start-rest-timer', handleStartTimer);
    return () => window.removeEventListener('start-rest-timer', handleStartTimer);
  }, []);

  const startTimer = (secs: number) => {
    setDuration(secs);
    setTimeLeft(secs);
    endTimeRef.current = Date.now() + secs * 1000;
    setIsActive(true);
  };

  const toggleTimer = () => {
    if (isActive) {
      setIsActive(false);
      endTimeRef.current = null;
    } else if (timeLeft > 0) {
      endTimeRef.current = Date.now() + timeLeft * 1000;
      setIsActive(true);
    } else {
      startTimer(duration);
    }
  };

  const resetTimer = () => {
    setIsActive(false);
    endTimeRef.current = null;
    setTimeLeft(duration);
  };

  const adjustTime = (secs: number) => {
    const newTime = Math.max(0, timeLeft + secs);
    setTimeLeft(newTime);
    if (isActive) {
      endTimeRef.current = Date.now() + newTime * 1000;
    } else {
      setDuration(newTime || 90); // Prevent 0 duration when inactive
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const safeDuration = duration > 0 ? duration : 1;
  const dashOffset = isActive || timeLeft > 0 ? (1 - timeLeft / safeDuration) * (2 * Math.PI * 88) : 0;

  return (
    <>
      {/* Floating Button */}
      <div className="fixed bottom-24 left-6 z-20 md:left-1/2 md:right-auto md:-translate-x-1/2 md:-ml-[180px]">
        <button
          onClick={() => setIsOpen(true)}
          className={`h-16 px-4 rounded-2xl flex items-center justify-center shadow-lg transition-transform hover:scale-105 active:scale-95 gap-2 font-semibold ${
            isActive 
              ? 'bg-accent-500 text-black shadow-accent-500/20' 
              : timeLeft > 0 
                ? 'bg-bg-surface-dark text-accent-500 border border-accent-500/30'
                : 'bg-bg-surface text-text-secondary border border-border-base'
          }`}
        >
          <Timer size={28} />
          {(isActive || timeLeft > 0) && (
            <span className="text-xl w-14 text-center tabular-nums">{formatTime(timeLeft)}</span>
          )}
        </button>
      </div>

      {/* Timer Modal */}
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Rest Timer">
        <div className="flex flex-col items-center gap-6 py-4">
          {/* Circular Display */}
          <div className="relative w-48 h-48 flex items-center justify-center">
            <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 192 192">
              <circle
                cx="96"
                cy="96"
                r="88"
                className="stroke-zinc-800"
                strokeWidth="8"
                fill="none"
              />
              <circle
                cx="96"
                cy="96"
                r="88"
                className="stroke-accent-500 transition-all duration-100 ease-linear"
                strokeWidth="8"
                fill="none"
                strokeDasharray={2 * Math.PI * 88}
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-5xl font-bold text-text-primary tabular-nums">
                {formatTime(timeLeft)}
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => adjustTime(-30)}
              className="p-4 bg-bg-surface border border-border-base rounded-2xl text-text-secondary hover:text-text-primary active:scale-95 transition-all font-medium"
            >
              -30s
            </button>
            
            <button
              onClick={toggleTimer}
              className={`w-20 h-20 rounded-full flex items-center justify-center active:scale-95 transition-all ${
                isActive 
                  ? 'bg-red-500/10 text-red-500 border border-red-500/30' 
                  : 'bg-accent-500 text-black shadow-lg shadow-accent-500/20'
              }`}
            >
              {isActive ? <Pause size={32} /> : <Play size={32} className="ml-1" />}
            </button>

            <button
              onClick={() => adjustTime(30)}
              className="p-4 bg-bg-surface border border-border-base rounded-2xl text-text-secondary hover:text-text-primary active:scale-95 transition-all font-medium"
            >
              +30s
            </button>
          </div>

          {/* Presets */}
          <div className="grid grid-cols-4 gap-2 w-full mt-4">
            {[60, 90, 120, 180].map((secs) => (
              <button
                key={secs}
                onClick={() => startTimer(secs)}
                className="py-3 bg-bg-surface border border-border-base rounded-xl text-sm font-medium text-text-secondary hover:bg-bg-surface-dark active:scale-95 transition-all"
              >
                {secs / 60}m
              </button>
            ))}
          </div>
          
          <button
            onClick={resetTimer}
            className="mt-2 flex items-center gap-2 text-text-tertiary hover:text-text-secondary py-2 px-4 rounded-lg active:bg-bg-surface transition-colors"
          >
            <RotateCcw size={16} />
            <span className="text-sm font-medium">Reset Timer</span>
          </button>
        </div>
      </Modal>
    </>
  );
}
