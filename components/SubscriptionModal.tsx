
import React from 'react';
import { VIP_PRICE, VIP_DURATION_MONTHS, PAYPAL_EMAIL } from '../constants';

interface SubscriptionModalProps {
  onClose: () => void;
}

const SubscriptionModal: React.FC<SubscriptionModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl">
        <div className="bg-indigo-600 p-8 text-white text-center">
          <h3 className="text-2xl font-bold">VIP Premium Access</h3>
          <p className="mt-2 text-indigo-100">Full freedom & professional support</p>
        </div>
        
        <div className="p-8 space-y-6">
          <div className="flex justify-between items-center border-b border-slate-100 pb-4">
            <div>
              <span className="text-3xl font-extrabold text-slate-900">{VIP_PRICE}</span>
              <span className="text-slate-500 text-sm ml-1">/ {VIP_DURATION_MONTHS} months</span>
            </div>
            <div className="bg-amber-100 text-amber-700 text-xs font-bold px-2 py-1 rounded">BEST VALUE</div>
          </div>
          
          <ul className="space-y-4">
            <li className="flex items-start gap-3 text-slate-700 text-sm">
              <svg className="w-5 h-5 text-green-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
              Unlimited Voice Conversations (Real-time)
            </li>
            <li className="flex items-start gap-3 text-slate-700 text-sm">
              <svg className="w-5 h-5 text-green-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
              Adaptive Intelligence & complex reasoning
            </li>
            <li className="flex items-start gap-3 text-slate-700 text-sm">
              <svg className="w-5 h-5 text-green-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
              Priority access to new personas
            </li>
            <li className="flex items-start gap-3 text-slate-700 text-sm">
              <svg className="w-5 h-5 text-indigo-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 21l-8.228-9.904A17.963 17.963 0 0112 5.07a17.963 17.963 0 018.228 6.026L12 21z" /></svg>
              <strong>Charitable Impact:</strong> Your donation helps fund orphanages, nursing homes, and mental health aid.
            </li>
          </ul>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <p className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-2">Donate via PayPal to creator Mas.R</p>
            <p className="text-sm font-mono text-indigo-600 bg-white p-2 rounded border border-indigo-100 break-all">
              {PAYPAL_EMAIL}
            </p>
            <p className="text-[10px] text-slate-400 mt-2">After donation, your account will be upgraded within 12 hours.</p>
          </div>

          <button 
            onClick={onClose}
            className="w-full py-4 rounded-2xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
          >
            I've Donated / Continue
          </button>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionModal;
