import React, { useState, useEffect, useRef } from 'react';
import { useLumiStore } from '../../store/lumiStore';
import { useToastStore } from '../../store/toastStore';
import { useAuthStore } from '../../store/authStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Sparkles, Trash2, User, Mic, MicOff, Volume2, VolumeX, PlayCircle, Loader2 } from 'lucide-react';
import { LumiAvatar } from '../../components/lumi/LumiAvatar';
import { useVoiceStore } from '../../store/voiceStore';
import { STTManager } from '../../lib/sttManager';
import { TTSManager } from '../../lib/ttsManager';

const LumiChat: React.FC = () => {
    const { messages, sendMessage, isLoading, clearSession, streamingMessage } = useLumiStore();
    const { 
      isListening, 
      toggleListening, 
      finalTranscript, 
      interimTranscript, 
      sttStatus,
      clearTranscript 
    } = useVoiceStore();

    const { student, user } = useAuthStore();
    const [input, setInput] = useState('');
    const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
    const [wasVoiceInitiated, setWasVoiceInitiated] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);
  
    // Auto-scroll to bottom
    useEffect(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }
    }, [messages, isLoading, streamingMessage]);

    // Sync with global STT
    useEffect(() => {
      if (finalTranscript) {
        setInput(prev => prev + (prev ? ' ' : '') + finalTranscript);
        clearTranscript();
      }
    }, [finalTranscript, clearTranscript]);

    const handleToggleListening = () => {
      if (!isListening) {
        setWasVoiceInitiated(true);
      }
      toggleListening(user?.language || 'en-IN');
    };

  const speak = (text: string, id: string) => {
    const tts = TTSManager.getInstance();
    
    if (speakingMessageId === id) {
      tts.stop();
      setSpeakingMessageId(null);
      return;
    }

    setSpeakingMessageId(id);
    tts.speak(text, {
      tier: student?.tier || 'scholar',
      language: user?.language || 'en-IN',
      onEnd: () => setSpeakingMessageId(null),
      onError: () => setSpeakingMessageId(null)
    });
  };

  const { addToast } = useToastStore();

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isLoading) return;
    const text = input.trim();
    setInput('');
    try {
      const response = await sendMessage(text);
      setWasVoiceInitiated(false); // Reset after use
      
      // If voice initiated, auto-speak the response
      if (wasVoiceInitiated && response) {
        // Wait a bit for the UI to update and then speak
        setTimeout(() => {
          const lastMsg = useLumiStore.getState().messages.slice(-1)[0];
          if (lastMsg && lastMsg.role === 'lumi') {
            speak(lastMsg.content, lastMsg.id);
          }
        }, 500);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const getTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] max-w-4xl mx-auto px-4 py-2">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border border-border bg-white rounded-2xl shadow-sm mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-pale flex items-center justify-center text-green shadow-inner">
            <Sparkles size={20} />
          </div>
          <div>
            <h2 className="font-bold text-near-black leading-none">Chat with Lumi</h2>
            <p className="text-[10px] text-muted mt-1 uppercase tracking-wider font-semibold">
              Personalized for {student?.tier || 'Scholar'} Tier
            </p>
          </div>
        </div>
        <button 
          onClick={() => {
            if (window.confirm('Are you sure you want to clear this conversation?')) {
              clearSession();
            }
          }}
          className="p-2 rounded-xl text-muted hover:text-red-500 hover:bg-red-50 transition-all"
          title="Clear Conversation"
        >
          <Trash2 size={18} />
        </button>
      </div>

      {/* Messages Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-2 space-y-6 scroll-smooth custom-scrollbar pb-4"
      >
        <AnimatePresence initial={false}>
          {messages.length === 0 && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center min-h-[400px] text-center p-8 space-y-6"
            >
              <div className="relative">
                <div className="w-24 h-24 rounded-[2rem] bg-white shadow-xl flex items-center justify-center relative z-10 p-4">
                  <LumiAvatar size={64} />
                </div>
                <div className="absolute inset-0 bg-green/10 blur-2xl rounded-full scale-150 animate-pulse" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-near-black">
                  Namaste, {user?.name?.split(' ')[0] || 'Friend'}!
                </h3>
                <p className="text-body mt-2 max-w-xs mx-auto leading-relaxed">
                  I'm Lumi, your personal AI tutor. Ask me anything about your chapters or subjects!
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-md">
                {[
                  "Explain photosynthesis simply",
                  "Give me a study plan for exams",
                  "What's the capital of France?",
                  "Tell me an inspiring story"
                ].map(suggest => (
                  <button 
                    key={suggest}
                    onClick={() => setInput(suggest)}
                    className="p-3 rounded-xl bg-white border border-border text-xs text-left hover:border-green hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-2 group"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-green/30 group-hover:bg-green transition-colors" />
                    {suggest}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {messages.map((msg, index) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, x: msg.role === 'student' ? 20 : -20, y: 10 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              className={`flex items-end gap-2 ${msg.role === 'student' ? 'flex-row-reverse' : 'flex-row'}`}
            >
              <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center mb-1 shadow-sm
                ${msg.role === 'student' ? 'bg-near-black text-white' : 'bg-pale text-green'}`}
              >
                {msg.role === 'student' ? <User size={14} /> : <Sparkles size={14} />}
              </div>

              <div 
                className={`max-w-[75%] p-4 shadow-sm relative group
                  ${msg.role === 'student' 
                    ? 'bg-pale text-green rounded-[14px_4px_14px_14px]' 
                    : 'bg-white text-near-black rounded-[4px_14px_14px_14px] border border-border/50'
                  }`}
              >
                {msg.role === 'lumi' && (
                  <span className="text-green text-[10px] mr-1" aria-hidden="true">✦</span>
                )}
                <div className="text-sm leading-relaxed whitespace-pre-wrap font-medium">
                  {msg.content}
                </div>
                <div className="flex items-center justify-between mt-3">
                  <div className={`text-[9px] font-mono uppercase tracking-tighter opacity-50 
                    ${msg.role === 'student' ? 'text-right' : 'text-left'}`}>
                    {getTime(msg.timestamp)} {msg.is_offline ? '• OFFLINE' : ''}
                  </div>
                  {msg.role === 'lumi' && (
                    <button 
                      onClick={() => speak(msg.content, msg.id)}
                      className={`p-1.5 rounded-lg transition-all ${speakingMessageId === msg.id ? 'bg-green text-white' : 'text-muted hover:bg-cream hover:text-green'}`}
                    >
                      {speakingMessageId === msg.id ? <VolumeX size={12} /> : <Volume2 size={12} />}
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}

          {streamingMessage !== null && (
            <motion.div
              initial={{ opacity: 0, x: -20, y: 10 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              className="flex items-end gap-2 flex-row"
            >
              <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center mb-1 shadow-sm bg-pale text-green">
                <Sparkles size={14} />
              </div>

              <div className="max-w-[75%] p-4 shadow-sm relative group bg-white text-near-black rounded-[4px_14px_14px_14px] border border-border/50">
                <span className="text-green text-[10px] mr-1" aria-hidden="true">✦</span>
                <div className="text-sm leading-relaxed whitespace-pre-wrap font-medium">
                  {streamingMessage}
                  <span className="inline-block w-1 h-4 bg-green ml-1 animate-pulse" />
                </div>
              </div>
            </motion.div>
          )}

          {isLoading && !streamingMessage && (
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-end gap-2"
            >
              <div className="w-8 h-8 rounded-full bg-pale text-green flex-shrink-0 flex items-center justify-center mb-1">
                <Sparkles size={14} />
              </div>
              <div className="bg-white p-4 rounded-2xl rounded-bl-none border border-border/50 shadow-sm flex gap-1.5">
                <span className="w-1.5 h-1.5 bg-green/40 rounded-full animate-bounce [animation-duration:0.8s]" />
                <span className="w-1.5 h-1.5 bg-green/60 rounded-full animate-bounce [animation-duration:0.8s] [animation-delay:0.2s]" />
                <span className="w-1.5 h-1.5 bg-green rounded-full animate-bounce [animation-duration:0.8s] [animation-delay:0.4s]" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Input Area */}
      <form 
        onSubmit={handleSend}
        className="mt-4 p-2 bg-white border border-border rounded-2xl shadow-lg focus-within:ring-2 focus-within:ring-green/20 transition-all"
      >
        <div className="flex flex-col gap-2">
          {sttStatus === 'error' && (
            <div className="px-4 py-1 text-[10px] text-red-500 font-bold bg-red-50 rounded-lg animate-pulse">
              Microphone error. Please check permissions.
            </div>
          )}
          <div className="flex items-center gap-2">
            <button 
              type="button"
              onClick={handleToggleListening}
              className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all relative
                ${isListening 
                  ? 'bg-red-500 text-white shadow-lg shadow-red-200' 
                  : 'bg-cream text-muted hover:text-green hover:bg-pale'
                }`}
              title={isListening ? "Stop Listening" : "Speak to Lumi"}
            >
              {isListening ? (
                <>
                  <MicOff size={20} />
                  <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-400 rounded-full animate-ping" />
                </>
              ) : <Mic size={20} />}
            </button>
            <input 
              type="text"
              value={isListening && interimTranscript ? (input + (input ? ' ' : '') + interimTranscript) : input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={sttStatus === 'listening' ? "I'm listening..." : "Type your question for Lumi..."}
              className="flex-1 px-4 py-3 rounded-xl bg-transparent border-none focus:ring-0 outline-none text-near-black text-sm"
              disabled={isLoading}
            />
            <button 
              type="submit"
              disabled={!input.trim() || isLoading}
              className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all shadow-md
                ${!input.trim() || isLoading 
                  ? 'bg-muted/20 text-muted cursor-not-allowed shadow-none' 
                  : 'bg-green text-white hover:brightness-110 active:scale-95 shadow-green/20'
                }`}
            >
              {isLoading ? (
                 <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Send size={20} />
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default LumiChat;
