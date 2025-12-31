import React, { useEffect } from 'react';
import { Home, RefreshCw, Trophy } from 'lucide-react';
import { QuizResult } from '../types';
import confetti from 'canvas-confetti';

interface ResultScreenProps {
  result: QuizResult;
  onRetry: () => void;
  onHome: () => void;
}

const ResultScreen: React.FC<ResultScreenProps> = ({ result, onRetry, onHome }) => {
  const percentage = Math.round((result.score / result.total) * 100);
  
  useEffect(() => {
    // Interactive: Trigger confetti if score is decent
    if (percentage >= 60) {
      const duration = 3000;
      const end = Date.now() + duration;

      const frame = () => {
        confetti({
          particleCount: 2,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#059669', '#fbbf24', '#34d399'] // Emerald & Gold theme
        });
        confetti({
          particleCount: 2,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#059669', '#fbbf24', '#34d399']
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      };
      frame();
    }
  }, [percentage]);
  
  let message = "Terus Belajar!";
  let subMessage = "Jangan patah semangat, ulangi lagi ya.";
  
  if (percentage === 100) {
      message = "Mumtaz! Sempurna!";
      subMessage = "Masya Allah, pemahamanmu sangat baik.";
  } else if (percentage >= 80) {
      message = "Masya Allah, Luar Biasa!";
      subMessage = "Sedikit lagi menuju sempurna!";
  } else if (percentage >= 60) {
      message = "Alhamdulillah, Cukup Baik";
      subMessage = "Tingkatkan terus hafalanmu.";
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] w-full p-6 text-center animate-fade-in">
      <div className="bg-white/90 backdrop-blur-sm p-8 md:p-12 rounded-3xl shadow-2xl max-w-2xl w-full border-t-8 border-emerald-500 relative overflow-hidden">
        
        {/* Background glow */}
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-emerald-50 to-transparent opacity-50 -z-10"></div>

        <div className="mb-6 relative">
             {percentage >= 80 && (
                <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 w-full h-full flex justify-center opacity-50">
                    <div className="w-32 h-32 bg-gold-400 rounded-full blur-3xl"></div>
                </div>
            )}
            <div className="relative inline-flex items-center justify-center w-28 h-28 bg-gradient-to-br from-gold-400 to-gold-600 rounded-full mb-4 shadow-lg animate-bounce-slow text-white border-4 border-white">
                <Trophy size={56} fill="currentColor" />
            </div>
            <h2 className="text-3xl font-bold text-gray-800 mb-2 font-serif">Kuis Selesai!</h2>
            <p className="text-emerald-600 font-bold text-xl">{message}</p>
            <p className="text-gray-500 text-sm mt-1">{subMessage}</p>
        </div>

        <div className="bg-emerald-50 rounded-2xl p-6 mb-8 border border-emerald-100 transform hover:scale-105 transition-transform duration-300 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-100 rounded-bl-full -mr-8 -mt-8 transition-all group-hover:bg-emerald-200"></div>
          
          <p className="text-gray-500 uppercase tracking-widest text-xs font-bold mb-2">Skor Akhir</p>
          <div className="flex items-center justify-center items-baseline gap-2">
            <span className="text-6xl md:text-7xl font-black text-emerald-700 font-serif tracking-tight">{result.score}</span>
            <span className="text-2xl text-gray-400 font-medium">/ {result.total}</span>
          </div>
          <div className={`mt-4 inline-block px-4 py-1 rounded-full font-semibold text-sm ${percentage >= 60 ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'}`}>
            {percentage}% Jawaban Benar
          </div>
        </div>

        <div className="bg-gray-50 rounded-xl p-4 mb-8 text-sm text-gray-500 italic border border-gray-100">
          "Barangsiapa menempuh jalan untuk menuntut ilmu, maka Allah akan memudahkan baginya jalan menuju surga."
          <br/><span className="text-xs font-semibold not-italic text-gray-400">(HR. Muslim)</span>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={onRetry}
            className="flex items-center justify-center gap-2 px-8 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-md hover:shadow-lg active:scale-95"
          >
            <RefreshCw size={20} />
            Coba Lagi
          </button>
          
          <button
             onClick={onHome} 
             className="flex items-center justify-center gap-2 px-8 py-3 bg-white text-emerald-700 border border-emerald-200 rounded-xl font-bold hover:bg-emerald-50 transition-all active:scale-95"
          >
            <Home size={20} />
            Menu Utama
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResultScreen;