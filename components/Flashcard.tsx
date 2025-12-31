import React from 'react';
import { Question } from '../types';
import { HelpCircle, CheckCircle2 } from 'lucide-react';

interface FlashcardProps {
  data: Question;
  isFlipped: boolean;
  onFlip: () => void;
}

const Flashcard: React.FC<FlashcardProps> = ({ data, isFlipped, onFlip }) => {
  return (
    <div 
      className="relative w-full max-w-xl h-72 md:h-80 cursor-pointer perspective-1000 group mx-auto mb-6"
      onClick={onFlip}
    >
      <div
        className={`relative w-full h-full duration-500 transform-style-3d transition-transform ${
          isFlipped ? 'rotate-y-180' : 'group-hover:scale-[1.02]'
        }`}
      >
        {/* Front Side (Question) */}
        <div className="absolute w-full h-full bg-white rounded-2xl shadow-xl border-b-4 border-emerald-600 backface-hidden flex flex-col items-center justify-center p-6 text-center overflow-hidden">
          {/* Subtle decoration */}
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-emerald-50 rounded-full blur-2xl opacity-60"></div>
          <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-gold-400/10 rounded-full blur-2xl opacity-60"></div>

          <div className="absolute top-4 left-4 bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider z-10">
            {data.category}
          </div>
          
          <div className="z-10 flex flex-col items-center">
            <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mb-4 animate-float">
                <HelpCircle className="text-emerald-500 w-8 h-8" />
            </div>
            <h3 className="text-xl md:text-2xl font-bold text-gray-800 leading-snug font-serif">
              {data.question}
            </h3>
          </div>
          
          <p className="absolute bottom-6 text-xs text-gray-400 font-medium uppercase tracking-widest flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Ketuk untuk melihat jawaban
          </p>
        </div>

        {/* Back Side (Answer) */}
        <div className="absolute w-full h-full bg-gradient-to-br from-emerald-600 to-emerald-800 card-pattern rounded-2xl shadow-xl border-b-4 border-emerald-900 backface-hidden rotate-y-180 flex flex-col items-center justify-center p-6 text-center text-white relative overflow-hidden">
          
          <div className="absolute top-4 left-4 bg-white/20 backdrop-blur-sm text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider border border-white/20">
            Jawaban
          </div>
          
          <div className="z-10 flex flex-col items-center w-full">
            <CheckCircle2 className="text-emerald-300 w-16 h-16 mb-4 drop-shadow-lg" />
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 w-full border border-white/10 shadow-inner">
                <p className="text-xl md:text-2xl font-medium leading-relaxed font-serif text-white">
                {data.answer}
                </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Flashcard;