
import React, { useState, useEffect } from 'react';
import { VoiceMode, UserSubscription } from './types';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ChatInterface from './components/ChatInterface';
import SubscriptionModal from './components/SubscriptionModal';
import TrialSurprise from './components/TrialSurprise';
import { TRIAL_DURATION_DAYS } from './constants';

const App: React.FC = () => {
  // Retrieve persisted voice mode or default to MALE
  const [voiceMode, setVoiceMode] = useState<VoiceMode>(() => {
    const savedMode = localStorage.getItem('hexo_voice_mode');
    return (savedMode as VoiceMode) || VoiceMode.MALE;
  });

  const [subscription, setSubscription] = useState<UserSubscription>(() => {
    const saved = localStorage.getItem('hexo_sub');
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        ...parsed,
        trialEndsAt: parsed.trialEndsAt ? new Date(parsed.trialEndsAt) : null,
        subscriptionEndsAt: parsed.subscriptionEndsAt ? new Date(parsed.subscriptionEndsAt) : null,
      };
    }
    return {
      isVip: false,
      trialEndsAt: null,
      subscriptionEndsAt: null
    };
  });

  const [showSubscription, setShowSubscription] = useState(false);
  const [showTrialSurprise, setShowTrialSurprise] = useState(false);

  // Persistence for Voice Mode
  useEffect(() => {
    localStorage.setItem('hexo_voice_mode', voiceMode);
  }, [voiceMode]);

  // Handle Trial Surprise and Subscription persistence logic
  useEffect(() => {
    const saved = localStorage.getItem('hexo_sub');
    if (!saved) {
      // First time visitor - Grant trial after a short delay
      const timer = setTimeout(() => {
        const trialDate = new Date();
        trialDate.setDate(trialDate.getDate() + TRIAL_DURATION_DAYS);
        const newSub: UserSubscription = {
          isVip: true,
          trialEndsAt: trialDate,
          subscriptionEndsAt: null
        };
        setSubscription(newSub);
        localStorage.setItem('hexo_sub', JSON.stringify(newSub));
        setShowTrialSurprise(true);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, []);

  const isAccessValid = subscription.isVip && (
    (subscription.trialEndsAt && subscription.trialEndsAt > new Date()) ||
    (subscription.subscriptionEndsAt && subscription.subscriptionEndsAt > new Date())
  );

  const toggleVoiceMode = () => {
    setVoiceMode(prev => prev === VoiceMode.MALE ? VoiceMode.FEMALE : VoiceMode.MALE);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar 
        voiceMode={voiceMode} 
        onToggleVoice={toggleVoiceMode}
        isVip={isAccessValid}
        onOpenVip={() => setShowSubscription(true)}
      />
      
      <main className="flex-grow container mx-auto px-4 py-8 max-w-6xl">
        <Hero voiceMode={voiceMode} />
        
        <div className="mt-12 bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200">
          <ChatInterface voiceMode={voiceMode} isVip={isAccessValid} />
        </div>
      </main>

      <footer className="py-8 text-center text-slate-500 text-sm">
        <p>© {new Date().getFullYear()} Hexo A.I – By Mas.R. All Rights Reserved.</p>
        <p className="mt-2 text-xs opacity-75 italic text-slate-400">Settings synchronized for your current browser session.</p>
        <p className="mt-2">Dedicated to mental wellness and social support.</p>
      </footer>

      {showSubscription && (
        <SubscriptionModal onClose={() => setShowSubscription(false)} />
      )}

      {showTrialSurprise && (
        <TrialSurprise onClose={() => setShowTrialSurprise(false)} />
      )}
    </div>
  );
};

export default App;
