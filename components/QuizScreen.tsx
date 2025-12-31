import React, { useState, useEffect, useRef } from 'react';
import { Question, QuizSettings } from '../types';
import Flashcard from './Flashcard';
import { ArrowRight, Clock, PauseCircle, PlayCircle, Home, CheckCircle, XCircle, RefreshCw, Eye, Flame, Volume2, VolumeX } from 'lucide-react';

interface QuizScreenProps {
  questions: Question[];
  settings: QuizSettings;
  onFinish: (score: number, total: number) => void;
  onHome: () => void;
}

const QuizScreen: React.FC<QuizScreenProps> = ({ questions, settings, onFinish, onHome }) => {
  // Queue State
  const [queue, setQueue] = useState<Question[]>(questions);
  
  // Stats
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0); // Interactive: Streak Counter
  const [answeredCount, setAnsweredCount] = useState(0);
  const totalQuestions = questions.length;

  // UI State
  const [isFlipped, setIsFlipped] = useState(false);
  const [timeLeft, setTimeLeft] = useState(settings.useTimer ? settings.timerDuration * 60 : 0);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(false); // Interactive: Sound Control
  
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    setQueue(questions);
  }, [questions]);

  // Sound Effect System
  const playSound = (type: 'beep' | 'success' | 'wrong' | 'flip') => {
    if (isMuted) return;

    if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') ctx.resume();

    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    const now = ctx.currentTime;

    if (type === 'beep') {
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(880, now);
        oscillator.frequency.exponentialRampToValueAtTime(440, now + 0.1);
        gainNode.gain.setValueAtTime(0.05, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);
        oscillator.start();
        oscillator.stop(now + 0.15);
    } else if (type === 'success') {
        // High pitch pleasant chord
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(523.25, now); // C5
        oscillator.frequency.linearRampToValueAtTime(659.25, now + 0.1); // E5
        gainNode.gain.setValueAtTime(0.1, now);
        gainNode.gain.linearRampToValueAtTime(0, now + 0.4);
        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);
        oscillator.start();
        oscillator.stop(now + 0.4);
    } else if (type === 'wrong') {
        // Low dissonant
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(150, now);
        oscillator.frequency.linearRampToValueAtTime(100, now + 0.2);
        gainNode.gain.setValueAtTime(0.1, now);
        gainNode.gain.linearRampToValueAtTime(0, now + 0.2);
        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);
        oscillator.start();
        oscillator.stop(now + 0.2);
    } else if (type === 'flip') {
        // Swish sound
        const bufferSize = ctx.sampleRate * 0.1; 
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const noiseFilter = ctx.createBiquadFilter();
        noiseFilter.type = 'lowpass';
        noiseFilter.frequency.value = 1000;
        gainNode.gain.setValueAtTime(0.05, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        noise.connect(noiseFilter);
        noiseFilter.connect(gainNode);
        gainNode.connect(ctx.destination);
        noise.start();
    }
  };

  // Timer Logic
  useEffect(() => {
    if (!settings.useTimer || isPaused) return;
    if (timeLeft <= 0) {
      onFinish(score, totalQuestions);
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 10 && prev > 0) playSound('beep');
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [settings.useTimer, timeLeft, isPaused, onFinish, score, totalQuestions, isMuted]);

  // Actions
  const handleFlip = () => {
    playSound('flip');
    setIsFlipped(!isFlipped);
  };

  const handleSkip = () => {
    if (queue.length > 1) {
        playSound('flip');
        const current = queue[0];
        const newQueue = [...queue.slice(1), current];
        setQueue(newQueue);
        setIsFlipped(false);
    } else {
        setIsFlipped(false);
    }
  };

  const handleJudge = (isCorrect: boolean) => {
    if (isCorrect) {
        setScore(s => s + 1);
        setStreak(s => s + 1); // Increment streak
        playSound('success');
    } else {
        setStreak(0); // Reset streak
        playSound('wrong');
    }
    
    setAnsweredCount(c => c + 1);
    const newQueue = queue.slice(1);
    
    if (newQueue.length === 0) {
        setTimeout(() => {
            onFinish(isCorrect ? score + 1 : score, totalQuestions);
        }, 300);
    } else {
        setQueue(newQueue);
        setIsFlipped(false);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const progress = (answeredCount / totalQuestions) * 100;
  const timerColor = timeLeft <= 15 ? 'text-red-600 animate-pulse' : 'text-emerald-700';
  const currentCard = queue[0];

  return (
    <div className="w-full max-w-4xl mx-auto p-4 flex flex-col h-full min-h-[90vh]">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-center gap-4 mb-6 bg-white/80 backdrop-blur-md p-4 rounded-xl shadow-sm border border-emerald-100 sticky top-2 z-20">
        
        <div className="flex items-center gap-2">
            <button onClick={onHome} className="p-2 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all" title="Menu Utama">
            <Home size={22} />
            </button>
            <button onClick={() => setIsMuted(!isMuted)} className="p-2 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all" title={isMuted ? "Unmute" : "Mute"}>
            {isMuted ? <VolumeX size={22} /> : <Volume2 size={22} />}
            </button>
        </div>

        {/* Progress & Streak */}
        <div className="w-full flex-grow flex flex-col md:px-4">
          <div className="flex justify-between text-sm font-semibold text-gray-500 mb-1">
            <span className="flex items-center gap-2">
                Progress
                {streak > 1 && (
                    <span className="flex items-center text-orange-500 text-xs bg-orange-50 px-2 py-0.5 rounded-full border border-orange-100 animate-pulse">
                        <Flame size={12} fill="currentColor" /> {streak} Streak!
                    </span>
                )}
            </span>
            <span>{answeredCount}/{totalQuestions}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-emerald-500 h-2.5 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        {/* Timer */}
        {settings.useTimer && (
          <div className="flex items-center gap-2 min-w-fit mt-2 md:mt-0">
             <button onClick={() => setIsPaused(!isPaused)} className="text-gray-400 hover:text-emerald-600 transition-colors">
              {isPaused ? <PlayCircle size={28} /> : <PauseCircle size={28} />}
            </button>
            <div className={`flex items-center gap-1 text-xl font-mono font-bold ${timerColor}`}>
              <Clock size={20} />
              {formatTime(timeLeft)}
            </div>
          </div>
        )}
      </div>

      {/* Main Flashcard Area */}
      <div className="flex-grow flex flex-col justify-center items-center relative py-4">
         {isPaused && (
            <div className="absolute inset-0 z-50 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center rounded-2xl animate-fade-in">
                <h3 className="text-3xl font-bold text-emerald-800 mb-4">Terjeda</h3>
                <button onClick={() => setIsPaused(false)} className="px-8 py-3 bg-emerald-600 text-white rounded-full hover:bg-emerald-700 shadow-lg font-semibold">
                    Lanjutkan
                </button>
            </div>
        )}

        {currentCard && (
            <div className="w-full animate-in fade-in zoom-in duration-300">
                <Flashcard
                    key={currentCard.id}
                    data={currentCard}
                    isFlipped={isFlipped}
                    onFlip={handleFlip}
                />
            </div>
        )}
      </div>

      {/* Control Buttons */}
      <div className="mt-auto flex justify-center items-center gap-4 w-full pb-6">
        {!isFlipped ? (
            <>
                <button
                    onClick={handleSkip}
                    className="flex-1 max-w-[150px] flex items-center justify-center gap-2 px-6 py-4 rounded-xl font-semibold bg-white text-gray-500 border border-gray-200 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-700 transition-all shadow-sm active:scale-95"
                    title="Jawab nanti"
                >
                    <RefreshCw size={20} />
                    <span className="hidden sm:inline">Lewati</span>
                </button>

                <button
                    onClick={handleFlip}
                    className="flex-[2] max-w-sm flex items-center justify-center gap-3 px-8 py-4 rounded-xl font-bold text-white bg-gradient-to-r from-emerald-500 to-emerald-700 hover:from-emerald-600 hover:to-emerald-800 shadow-lg shadow-emerald-200 transform active:scale-95 transition-all text-lg group"
                >
                    <Eye size={24} className="group-hover:scale-110 transition-transform"/>
                    <span>Lihat Jawaban</span>
                </button>
            </>
        ) : (
            <>
                <button
                    onClick={() => handleJudge(false)}
                    className="flex-1 max-w-xs flex items-center justify-center gap-2 px-6 py-4 rounded-xl font-bold bg-white text-red-500 border-2 border-red-100 hover:bg-red-50 hover:border-red-500 shadow-md transition-all active:scale-95"
                >
                    <XCircle size={28} />
                    <span className="text-lg">Salah</span>
                </button>

                <button
                    onClick={() => handleJudge(true)}
                    className="flex-1 max-w-xs flex items-center justify-center gap-2 px-6 py-4 rounded-xl font-bold bg-emerald-500 text-white border-2 border-emerald-500 hover:bg-emerald-600 hover:border-emerald-600 shadow-lg shadow-emerald-200 transition-all active:scale-95"
                >
                    <CheckCircle size={28} />
                    <span className="text-lg">Benar</span>
                </button>
            </>
        )}
      </div>
    </div>
  );
};

export default QuizScreen;