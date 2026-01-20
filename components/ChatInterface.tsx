
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { VoiceMode, ChatMessage } from '../types';
import { PERSONAS, SYSTEM_INSTRUCTION } from '../constants';

interface ChatInterfaceProps {
  voiceMode: VoiceMode;
  isVip: boolean;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ voiceMode, isVip }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isLiveActive, setIsLiveActive] = useState(false);
  const [liveTranscription, setLiveTranscription] = useState('');
  
  // Audio Visualizer States
  const [inputLevel, setInputLevel] = useState(0);
  const [outputLevel, setOutputLevel] = useState(0);
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  
  // Analyser Refs
  const inputAnalyserRef = useRef<AnalyserNode | null>(null);
  const outputAnalyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, liveTranscription]);

  // Handle regular chat
  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMsg: ChatMessage = { role: 'user', text: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [...messages.map(m => ({ role: m.role, parts: [{ text: m.text }] })), { role: 'user', parts: [{ text: input }] }],
        config: {
          systemInstruction: SYSTEM_INSTRUCTION(voiceMode),
          temperature: 0.9,
          topP: 0.95,
        }
      });

      const modelText = response.text || "I'm listening, please tell me more.";
      setMessages(prev => [...prev, { role: 'model', text: modelText, timestamp: new Date() }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', text: "I'm having a small technical difficulty, but I'm here for you. Could we try that again?", timestamp: new Date() }]);
    } finally {
      setIsTyping(false);
    }
  };

  // Live Audio Functions
  const encode = (bytes: Uint8Array) => {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  const decode = (base64: string) => {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  };

  const decodeAudioData = async (data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  };

  const updateVisualizers = useCallback(() => {
    if (inputAnalyserRef.current) {
      const dataArray = new Uint8Array(inputAnalyserRef.current.frequencyBinCount);
      inputAnalyserRef.current.getByteFrequencyData(dataArray);
      const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
      setInputLevel(average / 128); // Normalize to 0-1 approx
    }
    if (outputAnalyserRef.current) {
      const dataArray = new Uint8Array(outputAnalyserRef.current.frequencyBinCount);
      outputAnalyserRef.current.getByteFrequencyData(dataArray);
      const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
      setOutputLevel(average / 128);
    }
    animationFrameRef.current = requestAnimationFrame(updateVisualizers);
  }, []);

  const stopLive = () => {
    if (sessionRef.current) {
      sessionRef.current.close?.();
      sessionRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    if (inputAudioContextRef.current) {
      inputAudioContextRef.current.close();
      inputAudioContextRef.current = null;
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    setIsLiveActive(false);
    setInputLevel(0);
    setOutputLevel(0);
  };

  const startLive = async () => {
    if (!isVip) {
      alert("Voice conversation is a VIP feature. Enjoy your trial or upgrade to continue.");
      return;
    }

    try {
      setIsLiveActive(true);
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const persona = PERSONAS[voiceMode];

      const inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      inputAudioContextRef.current = inputAudioContext;
      audioContextRef.current = outputAudioContext;

      // Setup Output Analyser
      const outputAnalyser = outputAudioContext.createAnalyser();
      outputAnalyser.fftSize = 256;
      outputAnalyser.connect(outputAudioContext.destination);
      outputAnalyserRef.current = outputAnalyser;

      // Setup Input Analyser
      const inputAnalyser = inputAudioContext.createAnalyser();
      inputAnalyser.fftSize = 256;
      inputAnalyserRef.current = inputAnalyser;

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            const source = inputAudioContext.createMediaStreamSource(stream);
            source.connect(inputAnalyser); // Feed microphone to analyser
            
            const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) int16[i] = inputData[i] * 32768;
              const pcmBlob = {
                data: encode(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };
              sessionPromise.then(s => s.sendRealtimeInput({ media: pcmBlob }));
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputAudioContext.destination);
            
            // Start visualizer loop
            updateVisualizers();
          },
          onmessage: async (msg: LiveServerMessage) => {
            if (msg.serverContent?.outputTranscription) {
              setLiveTranscription(prev => prev + msg.serverContent!.outputTranscription!.text);
            }
            if (msg.serverContent?.turnComplete) {
              if (liveTranscription) {
                setMessages(prev => [...prev, { role: 'model', text: liveTranscription, timestamp: new Date() }]);
                setLiveTranscription('');
              }
            }
            const audioData = msg.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioData) {
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputAudioContext.currentTime);
              const buffer = await decodeAudioData(decode(audioData), outputAudioContext, 24000, 1);
              const source = outputAudioContext.createBufferSource();
              source.buffer = buffer;
              source.connect(outputAnalyser); // Connect to analyser before output
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sourcesRef.current.add(source);
              source.onended = () => sourcesRef.current.delete(source);
            }
            if (msg.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onerror: (e) => console.error("Live Error", e),
          onclose: () => setIsLiveActive(false),
        },
        config: {
          responseModalities: [Modality.AUDIO],
          outputAudioTranscription: {},
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: persona.voiceName } }
          },
          systemInstruction: SYSTEM_INSTRUCTION(voiceMode),
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error("Failed to start live session", err);
      setIsLiveActive(false);
    }
  };

  return (
    <div className="flex flex-col h-[600px]">
      {/* Header Info */}
      <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            {/* AI Output Level Visualizer Ring */}
            {isLiveActive && (
              <div 
                className={`absolute inset-0 rounded-full border-4 border-opacity-50 transition-all duration-75 ${voiceMode === VoiceMode.MALE ? 'border-blue-400' : 'border-pink-400'}`}
                style={{ transform: `scale(${1 + outputLevel * 0.5})`, opacity: outputLevel > 0.1 ? 1 : 0 }}
              ></div>
            )}
            <div className={`w-3 h-3 rounded-full absolute -bottom-0.5 -right-0.5 border-2 border-white z-10 ${isLiveActive ? 'bg-red-500 animate-pulse' : 'bg-green-500'}`}></div>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold relative z-10 ${voiceMode === VoiceMode.MALE ? 'bg-blue-600' : 'bg-pink-500'}`}>
              {voiceMode === VoiceMode.MALE ? 'A' : 'B'}
            </div>
          </div>
          <div>
            <h3 className="font-semibold text-slate-800">{PERSONAS[voiceMode].name}</h3>
            <div className="flex items-center gap-1.5">
               <p className="text-xs text-slate-500">{isLiveActive ? 'Speaking in Real-time' : 'Ready to listen'}</p>
               {isLiveActive && outputLevel > 0.05 && (
                 <div className="flex gap-0.5 items-end h-2">
                   {[1, 2, 3].map(i => (
                     <div key={i} className={`w-0.5 bg-indigo-500 rounded-full animate-bounce`} style={{ height: `${20 + Math.random() * 80}%`, animationDelay: `${i * 0.1}s` }}></div>
                   ))}
                 </div>
               )}
            </div>
          </div>
        </div>
        
        <button 
          onClick={isLiveActive ? stopLive : startLive}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all shadow-sm ${isLiveActive ? 'bg-red-100 text-red-600 hover:bg-red-200' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}
        >
          {isLiveActive ? (
            <><div className="w-2 h-2 rounded-full bg-red-600 animate-ping"></div> End Voice</>
          ) : (
            <><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg> Start Voice Consultation</>
          )}
        </button>
      </div>

      {/* Messages */}
      <div className="flex-grow overflow-y-auto p-6 space-y-4 bg-slate-50/30">
        {messages.length === 0 && !isLiveActive && (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-4 opacity-60">
            <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
            </div>
            <p className="text-slate-500 max-w-xs">Start a text conversation or initiate a voice consultation for a deeper connection.</p>
          </div>
        )}
        
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl px-5 py-3 shadow-sm ${m.role === 'user' ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'}`}>
              <p className="whitespace-pre-wrap leading-relaxed">{m.text}</p>
              <span className={`text-[10px] mt-1 block ${m.role === 'user' ? 'text-indigo-200' : 'text-slate-400'}`}>
                {m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        ))}
        
        {isLiveActive && liveTranscription && (
          <div className="flex justify-start">
            <div className="max-w-[80%] rounded-2xl px-5 py-3 bg-white border border-slate-200 rounded-bl-none shadow-sm italic text-slate-500">
              {liveTranscription}...
            </div>
          </div>
        )}

        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-slate-200 rounded-2xl px-4 py-2 flex gap-1 items-center">
              <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div>
              <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-75"></div>
              <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-150"></div>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input / Mic Visualization */}
      {!isLiveActive && (
        <div className="p-4 border-t border-slate-200 bg-white">
          <div className="flex gap-2">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder={`Message ${PERSONAS[voiceMode].name}...`}
              className="flex-grow px-5 py-3 rounded-xl bg-slate-100 border-none focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            />
            <button 
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              className="bg-indigo-600 text-white p-3 rounded-xl hover:bg-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
            >
              <svg className="w-6 h-6 rotate-90" fill="currentColor" viewBox="0 0 20 20"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" /></svg>
            </button>
          </div>
        </div>
      )}
      
      {isLiveActive && (
        <div className="p-8 bg-indigo-50 flex flex-col items-center justify-center relative overflow-hidden">
          {/* User Input Level Visualizer Bars */}
          <div className="flex gap-1.5 items-end h-16 mb-4">
            {[...Array(24)].map((_, i) => {
              const height = isLiveActive ? (10 + (inputLevel * 90 * (1 + Math.sin(i * 0.5) * 0.2))) : 10;
              return (
                <div 
                  key={i} 
                  className={`w-1.5 rounded-full transition-all duration-75 ${inputLevel > 0.1 ? 'bg-indigo-600' : 'bg-indigo-200'}`}
                  style={{ height: `${Math.min(100, height)}%` }}
                ></div>
              );
            })}
          </div>
          <div className="flex items-center gap-3">
             <div className={`w-8 h-8 rounded-full flex items-center justify-center ${inputLevel > 0.1 ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 scale-110' : 'bg-slate-200 text-slate-400'} transition-all`}>
               <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0 5 5 0 01-10 0 1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" /></svg>
             </div>
             <p className="text-indigo-600 font-bold text-sm tracking-wide">
               {inputLevel > 0.1 ? "I'm listening..." : "Silence is okay, take your time."}
             </p>
          </div>
          
          {/* AI Talking Overlay Indicator */}
          {outputLevel > 0.05 && (
            <div className="absolute top-4 right-4 bg-white/80 backdrop-blur px-3 py-1.5 rounded-full border border-indigo-100 flex items-center gap-2 shadow-sm animate-fade-in">
              <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-tighter">AI Responding</span>
              <div className="flex gap-0.5 items-center">
                <div className="w-1 h-3 bg-indigo-500 rounded-full animate-pulse"></div>
                <div className="w-1 h-4 bg-indigo-600 rounded-full animate-pulse delay-75"></div>
                <div className="w-1 h-3 bg-indigo-500 rounded-full animate-pulse delay-150"></div>
              </div>
            </div>
          )}
        </div>
      )}
      
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-5px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default ChatInterface;
