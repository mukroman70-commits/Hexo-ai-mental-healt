
import React from 'react';
import { TRIAL_DURATION_DAYS } from '../constants';

interface TrialSurpriseProps {
  onClose: () => void;
}

const TrialSurprise: React.FC<TrialSurpriseProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-indigo-900/40 backdrop-blur-md"></div>
      <div className="relative bg-white rounded-3xl max-w-sm w-full p-8 text-center shadow-2xl animate-bounce-short">
        <div className="w-20 h-20 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 20 20"><path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM5.884 6.98a1 1 0 00-1.458-1.366l-.707.707a1 1 0 001.366 1.458l.707-.707zM14.823 5.614a1 1 0 00-1.366 1.458l.707.707a1 1 0 101.458-1.366l-.707-.707zM10 8a2 2 0 100 4 2 2 0 000-4z" /><path fillRule="evenodd" d="M10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" /><path d="M4.5 10a.5.5 0 000 1h1a.5.5 0 000-1h-1zM14 10.5a.5.5 0 00.5-.5h1a.5.5 0 000 1h-1a.5.5 0 00-.5-.5zM8.116 13.02a1 1 0 00-1.366 1.458l.707.707a1 1 0 101.458-1.366l-.707-.707zM14.823 14.386a1 1 0 00-1.458-1.366l-.707.707a1 1 0 101.366 1.458l.707-.707z" clipRule="evenodd" /></svg>
        </div>
        <h3 className="text-2xl font-black text-slate-900 mb-2">Surprise Gift!</h3>
        <p className="text-slate-600 mb-6">
          You've been granted a <span className="text-indigo-600 font-bold">{TRIAL_DURATION_DAYS}-day VIP Premium Trial</span>. 
          Enjoy full access to voice consultations and all premium features.
        </p>
        <button 
          onClick={onClose}
          className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg"
        >
          Start My Session
        </button>
      </div>
      <style>{`
        @keyframes bounce-short {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-bounce-short {
          animation: bounce-short 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default TrialSurprise;
