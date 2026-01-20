
import React from 'react';
import { VoiceMode } from '../types';
import { PERSONAS } from '../constants';

interface NavbarProps {
  voiceMode: VoiceMode;
  onToggleVoice: () => void;
  isVip: boolean;
  onOpenVip: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ voiceMode, onToggleVoice, isVip, onOpenVip }) => {
  const currentPersona = PERSONAS[voiceMode];

  return (
    <nav className="glass sticky top-0 z-50 border-b border-slate-200 px-4 py-3">
      <div className="container mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold transition-colors ${voiceMode === VoiceMode.MALE ? 'bg-blue-600' : 'bg-pink-500'}`}>
            {voiceMode === VoiceMode.MALE ? 'H' : 'X'}
          </div>
          <div>
            <h1 className="font-bold text-slate-900 leading-none">Hexo A.I</h1>
            <span className="text-xs text-slate-500">By Mas.R</span>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-6">
          <div className="flex items-center gap-2 px-3 py-1 bg-slate-100 rounded-full">
            <span className="text-xs font-medium text-slate-600">Active Dr:</span>
            <span className={`text-xs font-bold ${voiceMode === VoiceMode.MALE ? 'text-blue-600' : 'text-pink-600'}`}>
              {currentPersona.name}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={onToggleVoice}
            className="flex items-center gap-2 px-4 py-2 rounded-full border border-slate-200 hover:bg-slate-50 transition-all text-sm font-medium"
          >
            Switch to {voiceMode === VoiceMode.MALE ? 'Female Voice' : 'Male Voice'}
          </button>
          
          <button 
            onClick={onOpenVip}
            className={`px-4 py-2 rounded-full transition-all text-sm font-bold shadow-sm ${isVip ? 'bg-amber-100 text-amber-700 border border-amber-200' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}
          >
            {isVip ? 'VIP Active' : 'Go VIP'}
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
