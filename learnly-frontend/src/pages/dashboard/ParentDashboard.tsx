import { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import type { SubjectStats, RecentActivity, StudentProgressSummary, VideoReport } from '../../api/progress.api';
import { progressApi } from '../../api/progress.api';
import { bountiesApi } from '../../api/bounties.api';
import type { Bounty, BountyCreate } from '../../api/bounties.api';

import { AlertCircle, Flame, BookOpen, Target, Sparkles, RefreshCw, Trophy, Plus, Video, Download, CheckCircle, Clock } from 'lucide-react';
import { LinkChildForm } from '../../components/features/parent/LinkChildForm';
import BountyList from '../../components/features/bounties/BountyList';
import CreateBountyModal from '../../components/features/bounties/CreateBountyModal';

// ── Skeletons ─────────────────────────────────────────────────────────────
function BarSkeleton() {
  return (
    <div className="space-y-2 animate-pulse">
      <div className="flex justify-between items-end">
        <div className="h-4 bg-pale rounded w-24" />
        <div className="h-4 bg-pale rounded w-10" />
      </div>
      <div className="h-2.5 w-full bg-pale rounded-full" />
    </div>
  );
}

function SubjectBar({ stat }: { stat: SubjectStats }) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-end">
        <span className="text-sm font-bold text-near-black">{stat.subject}</span>
        <span className="text-sm font-bold text-green">{stat.average_score.toFixed(0)}%</span>
      </div>
      <div className="h-2.5 w-full bg-pale rounded-full overflow-hidden">
        <div 
          className="h-full bg-green transition-all duration-1000" 
          style={{ width: `${stat.average_score}%` }}
        />
      </div>
    </div>
  );
}

function ActivitySkeleton() {
  return (
    <div className="flex items-center gap-4 px-6 py-4 animate-pulse">
      <div className="w-10 h-10 bg-pale rounded-xl" />
      <div className="flex-1 space-y-2">
        <div className="h-4 bg-pale rounded w-3/4" />
        <div className="h-3 bg-pale rounded w-1/2" />
      </div>
      <div className="w-16 h-6 bg-pale rounded-full" />
    </div>
  );
}


// ── Main component ────────────────────────────────────────────────────────
export function ParentDashboard() {
  const { user, parent } = useAuthStore();

  const [subjects, setSubjects] = useState<SubjectStats[]>([]);
  const [activity, setActivity] = useState<RecentActivity[]>([]);
  const [summary, setSummary] = useState<StudentProgressSummary | null>(null);
  const [bounties, setBounties] = useState<Bounty[]>([]);
  const [report, setReport] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [reportLoading, setReportLoading] = useState(false);
  const [bountiesLoading, setBountiesLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showLinkChildForm, setShowLinkChildForm] = useState(false);
  const [showCreateBountyModal, setShowCreateBountyModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'videos' | 'quizzes' | 'bounties'>('overview');
  const [videoReports, setVideoReports] = useState<VideoReport[]>([]);
  const [videoLoading, setVideoLoading] = useState(false);

  const hasChildren = (parent?.child_ids?.length ?? 0) > 0;
  const [selectedChildId, setSelectedChildId] = useState<string | null>(
    parent?.child_ids?.[0] ?? null
  );

  const loadData = async (childId: string | null) => {
    if (!childId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setBountiesLoading(true);
    setError(null);
    try {
      const [summaryData, subjectsData, activityData, bountiesData, videoData] = await Promise.all([
        progressApi.getSummary(childId),
        progressApi.getSubjects(childId),
        progressApi.getActivity(childId),
        bountiesApi.getBounties(childId),
        progressApi.getVideoReports(childId)
      ]);
      setSummary(summaryData);
      setSubjects(subjectsData);
      setActivity(activityData);
      setBounties(bountiesData);
      setVideoReports(videoData);
      setReport(null); // Clear report when switching children
    } catch {
      setError('Failed to load child progress. Please retry.');
    } finally {
      setLoading(false);
      setBountiesLoading(false);
      setVideoLoading(false);
    }
  };

  const handleDownloadVideoReport = () => {
    if (!videoReports.length) return;
    const headers = ['Video Title', 'Subject', 'Duration', 'Watched', 'Completion %', 'Date'];
    const rows = videoReports.map(v => [
      v.title,
      v.subject,
      v.duration,
      v.watched,
      `${v.completion}%`,
      v.date
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.body.appendChild(document.createElement('a'));
    link.href = URL.createObjectURL(blob);
    link.download = `Video_Engagement_Report_${selectedChildId}.csv`;
    link.click();
    document.body.removeChild(link);
  };

  const handleCreateBounty = async (data: BountyCreate) => {
    try {
      const newBounty = await bountiesApi.createBounty(data);
      setBounties([newBounty, ...bounties]);
    } catch (err) {
      console.error('Failed to create bounty:', err);
    }
  };

  useEffect(() => {
    if (hasChildren && !selectedChildId && parent?.child_ids?.[0]) {
      setSelectedChildId(parent.child_ids[0]);
    }
    loadData(selectedChildId);
  }, [selectedChildId, hasChildren]);

  const fetchWeeklyReport = async () => {
    if (!selectedChildId) return;
    setReportLoading(true);
    try {
      const data = await progressApi.weeklyReport(selectedChildId);
      setReport(data.report);
    } catch {
      setReport('Unable to generate report right now. Try again later.');
    } finally {
      setReportLoading(false);
    }
  };

  const totalQuizzes = summary?.total_quizzes ?? 0;
  const avgScore = summary?.average_score ?? 0;
  const streak = summary?.streak_days ?? 0;

  // Derive insights
  const strengths = subjects.filter(s => s.average_score >= 80);
  const areasToImprove = subjects.filter(s => s.average_score < 60);
  const totalXP = summary?.total_xp ?? 0;
  const level = summary?.level ?? 1;

  return (
    <div className="space-y-10 animate-fade-in">
      {/* ── HEADER ── */}
      <header className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="w-8 h-[1px] bg-green/40" />
          <span className="text-[10px] font-bold text-green uppercase tracking-[0.2em]">Guardian Portal</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-near-black font-display italic">
          Hello, {user?.name?.split(' ')[0]}
        </h1>
          {/* Child Selector & Link More */}
          <div className="flex items-center gap-3">
            {hasChildren && (parent?.child_ids?.length ?? 0) > 1 && (
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-muted uppercase tracking-wider">Switch Child:</span>
                <select 
                  value={selectedChildId || ''} 
                  onChange={(e) => setSelectedChildId(e.target.value)}
                  className="bg-pale/50 border-none rounded-xl px-4 py-2 text-sm font-bold text-near-black focus:ring-2 focus:ring-green transition-all"
                >
                  {parent?.child_ids?.map((id, idx) => (
                    <option key={id} value={id}>Child {idx + 1}</option>
                  ))}
                </select>
              </div>
            )}
            
            {hasChildren && (
              <button
                onClick={() => setShowLinkChildForm(!showLinkChildForm)}
                className={`text-xs font-bold px-4 py-2 rounded-xl transition-all ${
                  showLinkChildForm 
                    ? 'bg-red-50 text-red-500' 
                    : 'bg-green/10 text-green hover:bg-green/20'
                }`}
              >
                {showLinkChildForm ? 'Cancel' : 'Link another child'}
              </button>
            )}
          </div>
      </header>

      {/* ── ERROR STATE ── */}
      {error && (
        <div className="flex items-center gap-3 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700">
          <AlertCircle size={20} className="shrink-0" />
          <p className="text-sm font-medium flex-1">{error}</p>
          <button
            onClick={() => loadData(selectedChildId)}
            className="text-xs font-bold underline whitespace-nowrap"
          >
            Retry
          </button>
        </div>
      )}

      {/* ── TAB NAVIGATION ── */}
      <div className="flex gap-2 p-1 bg-white/50 backdrop-blur-sm border border-border rounded-2xl w-fit">
        {[
          { id: 'overview', label: 'Overview', icon: Target },
          { id: 'videos', label: 'Video Analysis', icon: Video },
          { id: 'quizzes', label: 'Quiz History', icon: BookOpen },
          { id: 'bounties', label: 'Bounties', icon: Trophy }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
              activeTab === tab.id 
                ? 'bg-near-black text-white shadow-lg' 
                : 'text-muted hover:text-near-black hover:bg-white'
            }`}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <>
          {/* ── HERO CARD ── */}
          <section className="bg-green rounded-[2.5rem] p-10 text-white shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-32 -mt-32" />
            <div className="relative z-10">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/50 mb-8">
                Child's Progress Overview
              </p>

              {!hasChildren ? (
                <div className="py-4 space-y-4">
                  <p className="text-2xl font-bold font-display">Start tracking progress</p>
                  <p className="text-sm opacity-75 max-w-md">
                    Once you link your child's account, you'll see their streak, quiz scores, and subject performance here.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-8">
                  {/* Streak */}
                  <div className="flex flex-col items-center text-center">
                    <div className="w-16 h-16 rounded-[2rem] bg-white/10 flex items-center justify-center mb-4 backdrop-blur-md">
                      <Flame size={28} className="text-amber-300" />
                    </div>
                    <p className="text-4xl font-bold font-display italic">
                      {loading ? '—' : streak}
                    </p>
                    <p className="text-[10px] opacity-60 mt-2 uppercase tracking-[0.2em] font-bold">
                      Streak
                    </p>
                  </div>

                  {/* Quizzes done */}
                  <div className="flex flex-col items-center text-center border-x border-white/10">
                    <div className="w-16 h-16 rounded-[2rem] bg-white/10 flex items-center justify-center mb-4 backdrop-blur-md">
                      <BookOpen size={28} />
                    </div>
                    <p className="text-4xl font-bold font-display italic">{loading ? '—' : totalQuizzes}</p>
                    <p className="text-[10px] opacity-60 mt-2 uppercase tracking-[0.2em] font-bold">
                      Quizzes
                    </p>
                  </div>

                  {/* Avg score */}
                  <div className="flex flex-col items-center text-center">
                    <div className="w-16 h-16 rounded-[2rem] bg-white/10 flex items-center justify-center mb-4 backdrop-blur-md">
                      <Target size={28} />
                    </div>
                    <p className="text-4xl font-bold font-display italic">
                      {loading ? '—' : `${avgScore.toFixed(0)}%`}
                    </p>
                    <p className="text-[10px] opacity-60 mt-2 uppercase tracking-[0.2em] font-bold">
                      Efficiency
                    </p>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* ── LINK CHILD FORM ── */}
          {(!hasChildren || showLinkChildForm) && (
            <section className="max-w-2xl mx-auto">
              <LinkChildForm />
            </section>
          )}

          {/* ── SUBJECT PROGRESS ── */}
          {hasChildren && (
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-near-black font-heading">
                Subject Performance
              </h2>
              <div className="bg-white rounded-2xl border border-border shadow-sm p-6 space-y-5">
                {loading ? (
                  Array(3)
                    .fill(0)
                    .map((_, i) => <BarSkeleton key={i} />)
                ) : subjects.length === 0 ? (
                  <div className="py-8 text-center">
                    <Target size={36} className="mx-auto text-muted opacity-20 mb-3" />
                    <p className="text-muted text-sm">
                      No quiz data yet. Your child hasn't completed any quizzes.
                    </p>
                  </div>
                ) : (
                  subjects.map((s) => <SubjectBar key={s.subject} stat={s} />)
                )}
              </div>
            </section>
          )}

          {/* ── INSIGHTS & FOCUS ── */}
          {hasChildren && subjects.length > 0 && (
            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-3xl border border-border shadow-sm p-8 space-y-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green/10 rounded-lg text-green">
                    <Target size={20} />
                  </div>
                  <h3 className="text-xl font-bold text-near-black font-heading">Learning Focus</h3>
                </div>
                
                <div className="space-y-4">
                  {strengths.length > 0 && (
                    <div className="p-4 rounded-2xl bg-green/5 border border-green/10">
                      <p className="text-xs font-bold text-green uppercase tracking-wider mb-1">Strength</p>
                      <p className="text-sm text-near-black font-semibold">
                        Excelling in <span className="text-green">{strengths[0].subject}</span> with {strengths[0].average_score.toFixed(0)}% average.
                      </p>
                    </div>
                  )}
                  
                  {areasToImprove.length > 0 ? (
                    <div className="p-4 rounded-2xl bg-amber/5 border border-amber/10">
                      <p className="text-xs font-bold text-amber-600 uppercase tracking-wider mb-1">Needs Focus</p>
                      <p className="text-sm text-near-black font-semibold">
                        Try practicing more <span className="text-amber-600">{areasToImprove[0].subject}</span> together.
                      </p>
                    </div>
                  ) : subjects.length > 0 && (
                    <div className="p-4 rounded-2xl bg-pale border border-green/20">
                      <p className="text-xs font-bold text-green uppercase tracking-wider mb-1">Consistency</p>
                      <p className="text-sm text-near-black font-semibold">
                        Steady progress across all subjects! Keep it up.
                      </p>
                    </div>
                  )}

                  <div className="pt-2">
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="font-medium text-muted">Level {level} Progress</span>
                      <span className="font-bold text-near-black">{totalXP % 1000}/1000 XP</span>
                    </div>
                    <div className="h-2 w-full bg-pale rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-green transition-all duration-1000" 
                        style={{ width: `${(totalXP % 1000) / 10}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-near-black rounded-3xl p-8 text-white flex flex-col justify-between shadow-xl relative overflow-hidden group">
                 <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                    <Sparkles size={120} />
                 </div>
                 <div>
                   <p className="text-xs font-bold text-green uppercase tracking-widest mb-2">Parent Tip</p>
                   <h3 className="text-2xl font-bold font-heading text-white leading-tight mb-4">
                     {avgScore >= 80 
                       ? "Great work! Time to challenge them with a harder tier?" 
                       : "Consistency is key. Try a 10-minute quiz session daily."}
                   </h3>
                   <p className="text-white/60 text-sm leading-relaxed">
                     Children who practice daily are 3x more likely to retain concepts. 
                     Encourage them to maintain their {streak} day streak!
                   </p>
                 </div>
                 <button onClick={() => setActiveTab('quizzes')} className="mt-8 w-full py-4 bg-white text-near-black rounded-2xl font-bold text-sm hover:bg-pale transition-colors">
                   View Full Statistics
                 </button>
              </div>
            </section>
          )}

          {/* ── LUMI WEEKLY REPORT ── */}
          {hasChildren && (
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-near-black font-heading flex items-center gap-2">
                <Sparkles size={20} className="text-amber" />
                Lumi's Weekly Report
              </h2>
              <div className="bg-white rounded-2xl border border-border shadow-sm p-6">
                {report ? (
                  <div className="space-y-4">
                    <p className="text-body leading-relaxed text-base">{report}</p>
                    <button
                      onClick={fetchWeeklyReport}
                      disabled={reportLoading}
                      className="flex items-center gap-2 text-xs font-bold text-muted hover:text-green transition-colors"
                    >
                      <RefreshCw size={14} className={reportLoading ? 'animate-spin' : ''} />
                      Regenerate Report
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center py-6 text-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-pale flex items-center justify-center">
                      <Sparkles size={26} className="text-green" />
                    </div>
                    <div>
                      <p className="font-semibold text-near-black">Get an AI-generated progress summary</p>
                      <button
                        onClick={fetchWeeklyReport}
                        disabled={reportLoading}
                        className="mt-4 flex items-center gap-2 px-6 py-3 rounded-xl bg-green text-white font-semibold text-sm
                                   hover:bg-green/90 hover:-translate-y-0.5 transition-all duration-200 shadow-md"
                      >
                        {reportLoading ? 'Generating...' : 'Generate Weekly Report'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}
        </>
      )}

      {activeTab === 'videos' && (
        <section className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1">
              <h2 className="text-3xl font-bold text-near-black font-heading tracking-tight">Video Engagement</h2>
              <p className="text-muted">Detailed breakdown of educational video interaction.</p>
            </div>
            
            <button 
              onClick={handleDownloadVideoReport}
              className="flex items-center gap-2 px-6 py-3 bg-white border-2 border-border rounded-xl font-bold text-near-black hover:bg-cream transition-all group"
            >
              <Download size={18} className="group-hover:translate-y-0.5 transition-transform" />
              Download Report
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-border shadow-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-pale/30 border-b border-border">
                    <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-widest">Video Lesson</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-widest">Subject</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-widest text-center">Completion</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-widest">Time Spent</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-widest">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {videoReports.map((video) => (
                    <tr key={video.id} className="hover:bg-cream/50 transition-colors group">
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-green/10 flex items-center justify-center text-green shrink-0">
                            <Video size={16} />
                          </div>
                          <span className="font-bold text-near-black group-hover:text-green transition-colors">{video.title}</span>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <span className="px-2.5 py-1 rounded-lg bg-pale text-near-black text-[10px] font-bold uppercase tracking-wider">
                          {video.subject}
                        </span>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex flex-col items-center gap-2">
                          <div className="flex items-center gap-2 w-full max-w-[120px]">
                            <div className="h-1.5 flex-1 bg-pale rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-green" 
                                style={{ width: `${video.completion}%` }}
                              />
                            </div>
                            <span className="text-xs font-bold text-near-black w-8 text-right">{video.completion}%</span>
                          </div>
                          {video.completion === 100 && (
                            <span className="flex items-center gap-1 text-[9px] font-bold text-green uppercase tracking-tighter">
                              <CheckCircle size={10} /> Fully Mastered
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2 text-muted">
                          <Clock size={14} />
                          <span className="text-sm font-semibold">{video.watched} <span className="opacity-40">/ {video.duration}</span></span>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <span className="text-sm font-medium text-muted">
                          {new Date(video.date).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Insights Card */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-3xl bg-green text-white shadow-xl flex flex-col justify-between">
              <h4 className="text-sm font-bold uppercase tracking-widest opacity-60">Total Watch Time</h4>
              <div>
                <p className="text-4xl font-bold font-display italic mt-4">8h 45m</p>
                <p className="text-xs opacity-60 mt-2">+12% from last week</p>
              </div>
            </div>
            <div className="p-6 rounded-3xl bg-near-black text-white shadow-xl flex flex-col justify-between">
              <h4 className="text-sm font-bold uppercase tracking-widest opacity-60">Avg. Completion</h4>
              <div>
                <p className="text-4xl font-bold font-display italic mt-4">92%</p>
                <p className="text-xs opacity-60 mt-2">Elite consistency detected</p>
              </div>
            </div>
            <div className="p-6 rounded-3xl bg-white border border-border shadow-md flex flex-col justify-between">
              <h4 className="text-sm font-bold uppercase tracking-widest text-muted">Top Subject</h4>
              <div>
                <p className="text-4xl font-bold font-display italic text-near-black mt-4">Science</p>
                <p className="text-xs text-green font-bold mt-2">12 videos mastered</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {activeTab === 'quizzes' && (
        <section className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
           <div className="flex items-center justify-between">
             <h2 className="text-3xl font-bold text-near-black font-heading tracking-tight">Quiz History</h2>
           </div>
           <div className="bg-white rounded-3xl border border-border shadow-card overflow-hidden">
            {activity.length === 0 ? (
              <div className="py-12 text-center">
                <BookOpen size={36} className="mx-auto text-muted opacity-20 mb-3" />
                <p className="text-muted text-sm">No quiz results yet.</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {activity.map((item, i) => (
                  <div key={i} className="flex items-center gap-4 px-6 py-5 hover:bg-cream/30 transition-colors">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 text-sm font-bold ${
                        item.score >= 70 ? 'bg-green/10 text-green' : 'bg-red-50 text-red-500'
                      }`}>
                      {item.score.toFixed(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-near-black text-lg">{item.title}</p>
                      <p className="text-xs text-muted mt-0.5">
                        {item.subject} · {new Date(item.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                    </div>
                    <span className={`text-xs font-bold px-4 py-1.5 rounded-full shrink-0 ${
                        item.score >= 70 ? 'bg-green text-white' : 'bg-red-500 text-white'
                      }`}>
                      {item.score >= 70 ? 'Passed' : 'Needs Review'}
                    </span>
                  </div>
                ))}
              </div>
            )}
           </div>
        </section>
      )}

      {activeTab === 'bounties' && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
           <div className="p-8 bg-pale/30 border-2 border-dashed border-border rounded-[40px] text-center">
             <p className="text-muted font-bold text-lg">Manage all your child's missions and rewards below.</p>
           </div>
        </div>
      )}

      {/* ── LEARNING BOUNTIES (Always shown for Bounties tab, and as a section for Overview) ── */}
      {(activeTab === 'overview' || activeTab === 'bounties') && (
        <section className="relative overflow-hidden p-10 rounded-[40px] bg-white border border-border shadow-card mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-12 relative z-10">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-pale text-green shadow-sm">
                  <Trophy size={28} />
                </div>
                <h2 className="text-3xl font-bold text-near-black font-heading tracking-tight">Learning Bounties</h2>
              </div>
              <p className="text-muted text-lg max-w-lg">
                Create meaningful goals and rewards to motivate your child.
              </p>
            </div>
            
            <button 
              onClick={() => setShowCreateBountyModal(true)}
              className="flex items-center justify-center gap-3 px-8 py-4.5 bg-near-black text-white rounded-[20px] text-lg font-bold hover:bg-green transition-all shadow-lg hover:shadow-green/20"
            >
              <Plus size={22} />
              <span>Set New Goal</span>
            </button>
          </div>
          
          <BountyList 
            bounties={bounties} 
            isParent={true} 
            isLoading={bountiesLoading} 
          />
        </section>
      )}

      {/* ── MODALS ── */}
      {showCreateBountyModal && selectedChildId && (
        <CreateBountyModal 
          studentId={selectedChildId}
          onClose={() => setShowCreateBountyModal(false)}
          onSubmit={handleCreateBounty}
        />
      )}
    </div>
  );
}
