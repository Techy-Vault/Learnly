import { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import { ChapterCard } from '../../components/features/chapters/ChapterCard';
import { ChapterCardSkeleton } from '../../components/ui/Skeleton';
import { Sparkles, ArrowRight, BookOpen, Target, TrendingUp, Trophy, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { progressApi } from '../../api/progress.api';
import type { StudentProgressSummary, SubjectStats as ApiSubjectStats } from '../../api/progress.api';
import { bountiesApi } from '../../api/bounties.api';
import type { Bounty as ApiBounty } from '../../api/bounties.api';
import { chaptersApi } from '../../api/chapters.api';
import type { Chapter, SubjectProgress, ProgressEvent } from '../../types';


import BountyList from '../../components/features/bounties/BountyList';
import { OfflineAiManager } from '../../components/offline/OfflineAiManager';

export function StudentDashboard() {
  const { user, student } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [bountiesLoading, setBountiesLoading] = useState(false);
  const [activeSubject, setActiveSubject] = useState('All');
  const [summary, setSummary] = useState<StudentProgressSummary | null>(null);
  const [subjectsStats, setSubjectsStats] = useState<ApiSubjectStats[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [bounties, setBounties] = useState<ApiBounty[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setBountiesLoading(true);
        const [summaryData, subjectsData, chaptersData, bountiesData] = await Promise.all([
          progressApi.getSummary(),
          progressApi.getSubjects(),
          chaptersApi.getAll(),
          bountiesApi.getBounties()
        ]);
        
        setSummary(summaryData);
        setSubjectsStats(subjectsData);
        setChapters(chaptersData);
        setBounties(bountiesData);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
        setBountiesLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleClaim = async (id: string) => {
    try {
      const updated = await bountiesApi.claimBounty(id);
      setBounties(bounties.map(b => b.id === id ? updated : b));
    } catch (err) {
      console.error('Failed to claim bounty:', err);
    }
  };

  const uniqueSubjects = ['All', ...new Set(chapters.map(c => c.subject))];
  const filteredChapters = activeSubject === 'All' 
    ? chapters 
    : chapters.filter(c => c.subject === activeSubject);

  // XP Progress Calculation
  const nextLevelXP = 1000;
  const currentLevelXP = (summary?.total_xp ?? 0) % nextLevelXP;
  const xpProgress = (currentLevelXP / nextLevelXP) * 100;

  return (
    <div className="space-y-10 animate-fade-in">
      {/* ── HEADER & STATS ── */}
      <section className="space-y-6">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-8 h-[1px] bg-green/40" />
              <span className="text-[10px] font-bold text-green uppercase tracking-[0.2em]">Student Command Center</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-near-black font-display italic">
              Welcome back, {user?.name?.split(' ')[0]}
            </h1>
            <p className="text-muted text-lg max-w-md">Your academic journey is evolving. Keep pushing the boundaries.</p>
          </div>
          
          <div className="flex flex-wrap gap-3">
            <div className="bg-white px-5 py-3 rounded-2xl shadow-sm border border-border flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber/10 text-amber flex items-center justify-center">
                <Sparkles size={20} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-muted uppercase tracking-wider">Streak</p>
                <p className="text-xl font-bold text-near-black">{summary?.streak_days ?? 0} Days</p>
              </div>
            </div>
            <div className="bg-white px-5 py-3 rounded-2xl shadow-sm border border-border flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-green/10 text-green flex items-center justify-center">
                <BookOpen size={20} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-muted uppercase tracking-wider">Total XP</p>
                <p className="text-xl font-bold text-near-black">{summary?.total_xp ?? 0}</p>
              </div>
            </div>
            <div className="bg-white px-5 py-3 rounded-2xl shadow-sm border border-border flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-pale text-near-black flex items-center justify-center">
                <TrendingUp size={20} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-muted uppercase tracking-wider">Avg Score</p>
                <p className="text-xl font-bold text-near-black">{summary?.average_score ?? 0}%</p>
              </div>
            </div>
          </div>
        </header>

        {/* Level Progress */}
        <div className="bg-white p-8 rounded-[2.5rem] shadow-card border border-border group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-green/5 blur-3xl -mr-16 -mt-16 group-hover:bg-green/10 transition-colors" />
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-pale flex items-center justify-center text-green">
                <Trophy size={24} />
              </div>
              <div>
                <span className="block text-sm font-bold text-near-black">Level {summary?.level ?? 1}</span>
                <span className="text-[10px] text-green px-2 py-0.5 bg-pale rounded-full uppercase font-bold tracking-wider">
                  {summary?.tier ?? 'Scholar'}
                </span>
              </div>
            </div>
            <div className="text-right">
              <span className="block text-xs font-bold text-muted uppercase tracking-widest mb-1">XP Progression</span>
              <span className="text-sm font-bold text-near-black">
                {currentLevelXP} <span className="text-muted">/</span> {nextLevelXP}
              </span>
            </div>
          </div>
          <div className="h-4 w-full bg-pale rounded-full overflow-hidden p-1">
            <div 
              className="h-full bg-green rounded-full transition-all duration-1000 ease-out shadow-[0_0_12px_rgba(45,106,79,0.3)]"
              style={{ width: `${xpProgress}%` }}
            />
          </div>
        </div>

        {/* ── BUILDER TIER ELITE TOOLS ── */}
        {student?.tier === 'builder' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 animate-in slide-in-from-bottom-4 duration-500">
            <Link 
              to="/builder/interview"
              className="relative overflow-hidden group p-6 rounded-3xl bg-near-black text-white shadow-xl hover:shadow-2xl transition-all"
            >
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Users size={80} />
              </div>
              <div className="relative z-10">
                <span className="px-2 py-0.5 bg-green text-[10px] font-bold rounded uppercase tracking-wider mb-3 inline-block">Elite Tool</span>
                <h3 className="text-xl font-bold font-heading mb-1">AI Mock Interview</h3>
                <p className="text-white/60 text-xs">Practice for placements with real-time AI feedback.</p>
              </div>
            </Link>
            
            <Link 
              to="/builder/audiobook"
              className="relative overflow-hidden group p-6 rounded-3xl bg-white border border-border shadow-md hover:border-green transition-all"
            >
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity text-green">
                <BookOpen size={80} />
              </div>
              <div className="relative z-10">
                <span className="px-2 py-0.5 bg-pale text-green text-[10px] font-bold rounded uppercase tracking-wider mb-3 inline-block">Elite Tool</span>
                <h3 className="text-xl font-bold font-heading mb-1 text-near-black">Audiobook Forge</h3>
                <p className="text-muted text-xs">Convert your study notes into high-quality audiobooks.</p>
              </div>
            </Link>
          </div>
        )}
      </section>

      {/* ── OFFLINE AI MANAGER ── */}
      <OfflineAiManager />

      {/* ── RECOMMENDED (Horizontal Scroll) ── */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-near-black font-heading flex items-center gap-2">
            Recommended for You <Sparkles size={18} className="text-amber" />
          </h2>
          <Link to="/chapters" className="text-green text-sm font-bold flex items-center gap-1 hover:underline">
            View All <ArrowRight size={14} />
          </Link>
        </div>
        
        <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 scrollbar-hide">
          {loading 
            ? Array(3).fill(0).map((_, i) => <div key={i} className="w-72 shrink-0 h-40 bg-white/50 animate-pulse rounded-2xl border border-border" />)
            : chapters.length > 0 ? (
                chapters.slice(0, 5).map(chapter => (
                  <ChapterCard key={chapter.id} chapter={chapter} variant="compact" />
                ))
              ) : (
                <div className="bg-white/50 border-2 border-dashed border-border rounded-2xl p-8 w-full text-center">
                  <p className="text-muted">No chapters yet. Start by uploading your study materials!</p>
                  <Link to="/chapters" className="text-green font-bold text-sm mt-2 inline-block">Upload now</Link>
                </div>
              )
          }
        </div>
      </section>

      {/* ── ACTIVE BOUNTIES ── */}
      <section className="relative overflow-hidden p-8 rounded-[32px] bg-white border border-border shadow-card mb-10">
        {/* Background Accent */}
        <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-pale/50 to-transparent pointer-events-none" />
        
        <div className="flex items-center justify-between mb-8 relative z-10">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold text-near-black font-heading flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-100 text-amber-600 shadow-sm animate-pulse">
                <Trophy size={24} />
              </div>
              My Active Missions
            </h2>
            <p className="text-muted font-medium">Complete these to unlock special rewards from your parents!</p>
          </div>
          
          <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-surface rounded-xl border border-border/50">
            <span className="w-2 h-2 rounded-full bg-green animate-pulse" />
            <span className="text-xs font-bold text-near-black uppercase tracking-wider">{bounties.filter(b => b.status === 'active').length} Active</span>
          </div>
        </div>

        <BountyList 
          bounties={bounties} 
          onClaim={handleClaim}
          isLoading={bountiesLoading}
        />
      </section>

      {/* ── SUBJECT PERFORMANCE ── */}
      {subjectsStats.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-near-black font-heading">Subject Performance</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {subjectsStats.map((stat) => (
              <div key={stat.subject} className="bg-white p-4 rounded-2xl border border-border shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-pale flex items-center justify-center text-green">
                  <Target size={24} />
                </div>
                <div>
                  <p className="text-sm font-bold text-near-black">{stat.subject}</p>
                  <p className="text-xs text-muted">{stat.quizzes_completed} Quizzes • {stat.average_score}% Avg</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── SUBJECT CURRICULUM ── */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-near-black font-heading">My Curriculum</h2>
          
          <div className="flex gap-2 bg-white/50 p-1 rounded-xl border border-border overflow-x-auto scrollbar-hide">
            {uniqueSubjects.map(subject => (
              <button
                key={subject}
                onClick={() => setActiveSubject(subject)}
                className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${
                  activeSubject === subject 
                    ? 'bg-green text-white shadow-sm' 
                    : 'text-muted hover:text-near-black hover:bg-white'
                }`}
              >
                {subject}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading 
            ? Array(3).fill(0).map((_, i) => <ChapterCardSkeleton key={i} />)
            : filteredChapters.length > 0 ? (
                filteredChapters.map(chapter => (
                  <ChapterCard key={chapter.id} chapter={chapter} />
                ))
              ) : (
                <div className="col-span-full py-20 text-center">
                  <BookOpen size={48} className="mx-auto text-muted mb-4 opacity-20" />
                  <p className="text-lg text-muted">No chapters found for this subject.</p>
                </div>
              )
          }
        </div>
      </section>
    </div>
  );
}
