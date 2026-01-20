
import React from 'react';
import { VoiceMode } from '../types';
import { PERSONAS } from '../constants';

interface HeroProps {
  voiceMode: VoiceMode;
}

const Hero: React.FC<HeroProps> = ({ voiceMode }) => {
  const persona = PERSONAS[voiceMode];

  return (
    <div className="text-center max-w-3xl mx-auto space-y-6 pt-10">
      <div className="inline-block px-4 py-1.5 rounded-full bg-indigo-50 text-indigo-700 text-sm font-semibold tracking-wide uppercase">
        Professional Mental Health Support
      </div>
      <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
        Healing Conversations with <span className={voiceMode === VoiceMode.MALE ? 'text-blue-600' : 'text-pink-600'}>{persona.name}</span>
      </h2>
      <p className="text-lg text-slate-600 leading-relaxed">
        Experience advanced, complex, and precise psychiatric counseling. Hexo A.I adapts to your style, providing an empathetic space for your mental wellness.
      </p>
      
      <div className="flex flex-wrap justify-center gap-4 mt-8">
        {persona.traits.map(trait => (
          <span key={trait} className="px-3 py-1 rounded-lg bg-white border border-slate-200 text-slate-600 text-sm shadow-sm">
            #{trait}
          </span>
        ))}
      </div>
    </div>
  );
};

export default Hero;
