import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Play, 
  Square, 
  Settings, 
  MessageSquare, 
  Shield, 
  ChevronRight,
  Loader2,
  Video,
  Mic,
  Monitor,
  Zap,
  ShieldCheck,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { useInterviewStore } from '../../store/interviewStore';
import { WebcamPreview } from '../../components/features/interview/WebcamPreview';
import { Button } from '../../components/ui/Button';
import { useNavigate } from 'react-router-dom';
import { BeyondPresenceAvatar } from '../../components/features/interview/BeyondPresenceAvatar';
import { Logo } from '../../components/ui/Logo';
import { useVoiceStore } from '../../store/voiceStore';
import { MicOff, Sparkles } from 'lucide-react';
import { useToastStore } from '../../store/toastStore';
import { TTSManager } from '../../lib/ttsManager';
import { useAuthStore } from '../../store/authStore';

export function MockInterview() {
  const navigate = useNavigate();
  const { currentSession, startSession, endSession, addMessage } = useInterviewStore();
  const { isListening, toggleListening, finalTranscript, clearTranscript } = useVoiceStore();
  const { student, user } = useAuthStore();
  const { addToast } = useToastStore();

  const [isStarting, setIsStarting] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  
  const handleStart = async (type: string) => {
    setIsStarting(true);
    try {
      // Simulate API call delay
      await new Promise(r => setTimeout(r, 1000));
      startSession(type);
      
      const greeting = type === 'technical' 
        ? `Welcome to your technical assessment. I'm Lumi, and I'll be your interviewer today. Let's start with a core concept. Can you explain the difference between a process and a thread in a way that an 8th grader would understand?`
        : `Hello! I'm Lumi. I'm excited to learn more about your journey and behavioral skills. To get started, tell me about a time you had to learn a difficult topic very quickly. How did you handle it?`;
      
      addMessage('interviewer', greeting);
      
      // Speak the greeting
      TTSManager.getInstance().speak(greeting, {
        tier: student?.tier || 'scholar',
        language: user?.language || 'en-IN'
      });
      
      addToast(`Starting ${type} interview...`, 'info');
    } catch (err) {
      addToast('Failed to start interview session.', 'error');
    } finally {
      setIsStarting(false);
    }
  };

  // Sync voice transcript to interview
  useEffect(() => {
    if (finalTranscript && currentSession) {
      addMessage('student', finalTranscript);
      clearTranscript();
    }
  }, [finalTranscript, currentSession, addMessage, clearTranscript]);

  return (
    <div className="min-h-screen bg-[#0A0B0A] text-white font-body selection:bg-green selection:text-white">
      {/* Top Header */}
      <header className="border-b border-white/5 bg-black/40 p-4 backdrop-blur-2xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-4">
          <div className="flex items-center gap-6">
            <Logo variant="icon" className="h-10 w-10" />
            <div className="h-8 w-[1px] bg-white/10 hidden md:block" />
            <div>
              <h1 className="text-sm font-bold tracking-[0.1em] text-white/90">INTERVIEW COMMAND CENTER</h1>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-green animate-pulse" />
                <p className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Secure Session // Builder Tier</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-6">
            <div className="hidden md:flex items-center space-x-4">
              <div className="text-right">
                <p className="text-[10px] text-white/40 uppercase">Connection</p>
                <p className="text-xs font-mono text-green">STABLE 14ms</p>
              </div>
              <div className="text-right border-l border-white/10 pl-4">
                <p className="text-[10px] text-white/40 uppercase">Signal</p>
                <p className="text-xs font-mono text-green">ENCRYPTED</p>
              </div>
            </div>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setShowSettings(!showSettings)}
              className="text-white/60 hover:text-white"
            >
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid h-[calc(100vh-64px)] grid-cols-1 gap-4 p-4 lg:grid-cols-12">
        <div className="relative flex flex-col space-y-4 lg:col-span-8 h-full">
          <div className="relative flex-1 overflow-hidden rounded-[2.5rem] border border-white/5 bg-neutral-900/40 shadow-2xl backdrop-blur-sm">
            {!currentSession ? (
              <div className="flex h-full w-full flex-col items-center justify-center p-12 text-center relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(45,106,79,0.1),transparent)]" />
                
                <motion.div 
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="mb-8 relative"
                >
                  <div className="w-24 h-24 rounded-[2rem] bg-green/10 flex items-center justify-center border border-green/20">
                    <Video className="h-10 w-10 text-green" />
                  </div>
                  <div className="absolute -inset-4 bg-green/20 blur-3xl rounded-full -z-10 animate-pulse" />
                </motion.div>

                <h2 className="mb-4 text-3xl font-bold font-heading">Ready for your Mock Interview?</h2>
                <p className="mb-10 max-w-md text-white/50 text-lg leading-relaxed">
                  Face a realistic AI interviewer designed to test your limits. Ensure your webcam and mic are optimized.
                </p>
                
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 w-full max-w-2xl">
                  <InterviewTypeCard 
                    title="Technical Sprint"
                    desc="DSA, System Design, Core Computer Science"
                    icon={<Monitor className="h-6 w-6" />}
                    onClick={() => handleStart('technical')}
                    isLoading={isStarting}
                  />
                  <InterviewTypeCard 
                    title="HR & Behavioral"
                    desc="Soft skills, Leadership, Cultural Fit"
                    icon={<MessageSquare className="h-6 w-6" />}
                    onClick={() => handleStart('hr')}
                    isLoading={isStarting}
                  />
                </div>
              </div>
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-black">
                <BeyondPresenceAvatar />
                
                {/* Overlay Controls */}

                <div className="absolute bottom-8 left-1/2 flex -translate-x-1/2 items-center space-x-4 rounded-full bg-black/60 p-2 backdrop-blur-xl border border-white/10">
                   <button 
                    onClick={() => toggleListening()}
                    className={`rounded-full p-4 transition-all ${isListening ? 'bg-red-500 text-white animate-pulse' : 'hover:bg-white/10 text-white'}`}
                   >
                     {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                   </button>
                   <button 
                    onClick={() => {
                      const sessionId = currentSession?.id;
                      endSession();
                      if (sessionId) navigate(`/builder/interview/results/${sessionId}`);
                    }}
                    className="rounded-full bg-red-500/20 p-4 text-red-500 hover:bg-red-500 transition-colors hover:text-white"
                   >

                     <Square className="h-5 w-5 fill-current" />
                   </button>
                </div>
              </div>
            )}
          </div>
          
          {/* Bottom Row: Transcript / Notes */}
          <div className="h-48 rounded-3xl border border-white/10 bg-neutral-900/30 p-6 backdrop-blur-sm overflow-y-auto">
             <div className="mb-4 flex items-center justify-between">
                <h3 className="text-[10px] font-bold uppercase tracking-widest text-white/40">Live Transcript</h3>
                <div className="h-1 w-1 rounded-full bg-green animate-ping" />
             </div>
             {currentSession?.messages.length ? (
               <div className="space-y-3 font-mono text-xs">
                 {currentSession.messages.map((m, i) => (
                   <div key={i} className={m.role === 'interviewer' ? 'text-green' : 'text-white/60'}>
                     <span className="mr-2 uppercase">[{m.role}]</span> {m.text}
                   </div>
                 ))}
               </div>
             ) : (
               <p className="text-xs text-white/20 italic">No audio detected yet...</p>
             )}
          </div>
        </div>

        <div className="flex flex-col space-y-4 lg:col-span-4 h-full">
          <WebcamPreview 
            isActive={!!currentSession} 
            className="aspect-video w-full rounded-[2rem] border border-white/5 bg-neutral-900/40"
          />
          
          <div className="flex-1 rounded-[2.5rem] border border-white/5 bg-neutral-900/40 p-8 backdrop-blur-sm">
            <h3 className="mb-8 text-[11px] font-bold uppercase tracking-[0.2em] text-white/30">Real-time Analytics</h3>
            
            <div className="space-y-8">
              <AnalyticItem label="Filler Word Frequency" value="Low" trend="stable" icon={<Zap size={14} />} />
              <AnalyticItem label="Speech Clarity" value="84%" trend="up" icon={<CheckCircle2 size={14} />} />
              <AnalyticItem label="Confidence Score" value="72/100" trend="down" icon={<Sparkles size={14} />} />
              <AnalyticItem label="Session Duration" value="12:45" trend="stable" icon={<Clock size={14} />} />
            </div>
            
            <div className="mt-12 rounded-3xl bg-green/5 p-6 border border-green/10">
              <div className="flex items-center gap-3 mb-3">
                <Sparkles className="w-4 h-4 text-green" />
                <p className="text-[11px] uppercase tracking-widest text-green font-bold">Lumi Insight</p>
              </div>
              <p className="text-sm leading-relaxed text-white/60 font-medium">
                "You're using 'um' less frequently than your last session. Keep focusing on structured answers for DSA questions. Your confidence is peaking during system design topics."
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function InterviewTypeCard({ title, desc, icon, onClick, isLoading }: any) {
  return (
    <button 
      onClick={onClick}
      disabled={isLoading}
      className="group relative flex flex-col items-start rounded-2xl border border-white/5 bg-white/[0.03] p-6 text-left transition-all hover:border-green/50 hover:bg-green/5 disabled:opacity-50"
    >
      <div className="mb-4 rounded-xl bg-white/5 p-3 group-hover:bg-green/20 group-hover:text-green transition-colors">
        {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : icon}
      </div>
      <h4 className="mb-1 text-sm font-bold">{title}</h4>
      <p className="text-[10px] text-white/40 leading-relaxed">{desc}</p>
      <ChevronRight className="absolute bottom-6 right-6 h-4 w-4 text-white/0 group-hover:text-green transition-all -translate-x-2 group-hover:translate-x-0" />
    </button>
  );
}

function AnalyticItem({ label, value, trend, icon }: any) {
  return (
    <div className="flex items-center justify-between group">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-white/5 text-white/30 group-hover:bg-green/10 group-hover:text-green transition-colors">
          {icon}
        </div>
        <span className="text-[11px] uppercase tracking-wider text-white/40 font-medium">{label}</span>
      </div>
      <div className="flex items-center space-x-3">
        <span className="font-mono text-sm font-bold text-white/90">{value}</span>
        <div className={`h-1.5 w-1.5 rounded-full shadow-[0_0_8px_currentColor] ${
          trend === 'up' ? 'text-green bg-green' : trend === 'down' ? 'text-red-500 bg-red-500' : 'text-neutral-500 bg-neutral-500'
        }`} />
      </div>
    </div>
  );
}
