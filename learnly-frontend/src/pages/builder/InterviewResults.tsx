import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Trophy, 
  MessageCircle, 
  AlertCircle, 
  ChevronRight, 
  ArrowLeft,
  Share2,
  Download,
  Sparkles
} from 'lucide-react';
import { interviewsApi } from '../../api/interviews.api';
import type { InterviewSession } from '../../types';
import { Button } from '../../components/ui/Button';

export function InterviewResults() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState<InterviewSession | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchSession();
    }
  }, [id]);

  const fetchSession = async () => {
    try {
      const data = await interviewsApi.getSession(id!);
      setSession(data);
    } catch (err) {
      console.error('Error fetching session:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="flex h-screen items-center justify-center bg-black text-white">Loading results...</div>;
  if (!session) return <div className="flex h-screen items-center justify-center bg-black text-white">Session not found.</div>;

  return (
    <div className="min-h-screen bg-black text-white pb-20">
      {/* Header */}
      <div className="mx-auto max-w-5xl px-6 pt-12">
        <button 
          onClick={() => navigate('/dashboard')}
          className="mb-8 flex items-center text-sm text-white/40 hover:text-white transition-colors"
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
        </button>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="mb-2 flex items-center space-x-2">
              <span className="rounded-full bg-green/20 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-green">
                Session Complete
              </span>
              <span className="text-[10px] text-white/40 uppercase tracking-widest">
                {new Date(session.created_at).toLocaleDateString()}
              </span>
            </div>
            <h1 className="text-4xl font-bold tracking-tight">Interview Performance</h1>
          </div>
          
          <div className="flex items-center space-x-4">
            <Button variant="secondary" className="bg-white/5 border-white/10 hover:bg-white/10">
              <Download className="mr-2 h-4 w-4" /> Export Report
            </Button>
            <Button className="bg-green hover:bg-green-dark text-white font-bold">
              <Share2 className="mr-2 h-4 w-4" /> Share Success
            </Button>
          </div>
        </div>

        {/* Score Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-12">
           <ScoreCard label="Overall Score" score={session.score?.overall || 0} isMain />
           <ScoreCard label="Communication" score={session.score?.communication || 0} />
           <ScoreCard label="Technical" score={session.score?.technical || 0} />
           <ScoreCard label="Confidence" score={session.score?.confidence || 0} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-8 space-y-8">
            {/* Lumi Feedback */}
            <section className="rounded-3xl border border-green/20 bg-green/5 p-8 relative overflow-hidden">
               <div className="absolute top-0 right-0 p-8 opacity-10">
                 <Sparkles className="h-24 w-24 text-green" />
               </div>
               <div className="relative">
                 <h2 className="mb-4 flex items-center text-lg font-bold">
                   <MessageCircle className="mr-3 h-5 w-5 text-green" /> Lumi's Deep Insight
                 </h2>
                 <p className="text-white/80 leading-relaxed">
                   {session.feedback || "Analyzing your performance data..."}
                 </p>
               </div>
            </section>

            {/* Transcript */}
            <section className="rounded-3xl border border-white/10 bg-neutral-900/30 p-8">
               <h2 className="mb-6 text-lg font-bold">Full Session Transcript</h2>
               <div className="space-y-6">
                 {session.transcript.map((msg, i) => (
                   <div key={i} className="flex space-x-4">
                      <div className={`mt-1 h-2 w-2 flex-shrink-0 rounded-full ${
                        msg.role === 'interviewer' ? 'bg-green' : 'bg-white/40'
                      }`} />
                      <div>
                        <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-white/40">
                          {msg.role} • {msg.timestamp}
                        </p>
                        <p className="text-sm text-white/70 leading-relaxed font-mono">
                          {msg.text}
                        </p>
                      </div>
                   </div>
                 ))}
               </div>
            </section>
          </div>

          {/* Side Content */}
          <div className="lg:col-span-4 space-y-8">
            {/* Weak Areas */}
            <div className="rounded-3xl border border-white/10 bg-neutral-900/50 p-8">
               <h3 className="mb-6 flex items-center text-sm font-bold uppercase tracking-widest text-white/40">
                 <AlertCircle className="mr-2 h-4 w-4" /> Key Improvements
               </h3>
               <div className="space-y-4">
                 {session.weak_areas.map((area, i) => (
                   <div key={i} className="flex items-center justify-between rounded-2xl bg-white/5 p-4 border border-white/5">
                      <span className="text-sm text-white/80">{area}</span>
                      <ChevronRight className="h-4 w-4 text-white/20" />
                   </div>
                 ))}
               </div>
               
               <Button className="mt-8 w-full bg-white/5 border-white/10 text-white hover:bg-white/10">
                 Practice These Topics
               </Button>
            </div>

            {/* Next Steps */}
            <div className="rounded-3xl bg-gradient-to-br from-green/20 to-transparent p-8 border border-green/20">
               <h3 className="mb-4 text-lg font-bold">Next Sprint?</h3>
               <p className="mb-6 text-sm text-white/60 leading-relaxed">
                 You're 15 XP away from reaching your daily goal. Solve 2 DSA problems to keep your streak alive!
               </p>
               <Button 
                onClick={() => navigate('/builder/dsa')}
                className="w-full bg-green text-white font-bold"
               >
                 Start DSA Sprint
               </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ScoreCard({ label, score, isMain = false }: any) {
  return (
    <div className={`rounded-3xl border p-6 flex flex-col justify-between ${
      isMain 
        ? 'bg-green border-green text-white'
        : 'bg-neutral-900/50 border-white/10 text-white'
    }`}>
      <span className={`text-[10px] font-bold uppercase tracking-widest ${
        isMain ? 'text-black/60' : 'text-white/40'
      }`}>
        {label}
      </span>
      <div className="mt-4 flex items-baseline space-x-1">
        <span className="text-4xl font-black">{score}</span>
        <span className={`text-sm ${isMain ? 'text-black/40' : 'text-white/20'}`}>/100</span>
      </div>
      
      <div className="mt-4 h-1 w-full rounded-full bg-black/10 overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className={`h-full ${isMain ? 'bg-black' : 'bg-green'}`}
        />
      </div>
    </div>
  );
}
