import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { quizzesApi } from '../../api/quizzes.api';
import { progressApi } from '../../api/progress.api';
import type { RecentActivity, VideoReport } from '../../api/progress.api';
import type { Quiz } from '../../types';
import {
  BookOpen,
  ClipboardList,
  Plus,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  Users,
  Video,
  Download,
  CheckCircle
} from 'lucide-react';

// ── Skeleton ──────────────────────────────────────────────────────────────
function StatCardSkeleton() {
  return (
    <div className="bg-white p-6 rounded-2xl border border-border shadow-sm animate-pulse">
      <div className="h-3 w-24 bg-pale rounded mb-4" />
      <div className="h-8 w-16 bg-pale rounded" />
    </div>
  );
}

function RowSkeleton() {
  return (
    <div className="flex items-center gap-4 p-4 animate-pulse">
      <div className="w-10 h-10 rounded-xl bg-pale shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-3 w-2/3 bg-pale rounded" />
        <div className="h-3 w-1/3 bg-pale rounded" />
      </div>
      <div className="h-6 w-16 bg-pale rounded-full" />
    </div>
  );
}

// ── Status badge ──────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: string }) {
  const styles =
    status === 'published'
      ? 'bg-green/10 text-green'
      : 'bg-amber/10 text-amber';
  return (
    <span className={`text-xs font-bold px-3 py-1 rounded-full capitalize ${styles}`}>
      {status}
    </span>
  );
}

// ── Main component ────────────────────────────────────────────────────────
export function TeacherDashboard() {
  const { user } = useAuthStore();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [activity, setActivity] = useState<RecentActivity[]>([]);
  const [videoReports, setVideoReports] = useState<VideoReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'videos' | 'submissions'>('overview');

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      setError(null);
      try {
        const [quizData, activityData, videoData] = await Promise.all([
          quizzesApi.list(),
          progressApi.getActivity(),
          progressApi.getVideoReports('class-alpha') // Mock class ID
        ]);
        setQuizzes(quizData);
        setActivity(activityData);
        setVideoReports(videoData);
      } catch {
        setError('Failed to load dashboard data. Please retry.');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const handleDownloadVideoReport = () => {
    if (!videoReports.length) return;
    const headers = ['Student ID', 'Video Title', 'Subject', 'Duration', 'Watched', 'Completion %', 'Date'];
    const rows = videoReports.map(v => [
      'STU-' + Math.floor(Math.random() * 9000 + 1000), // Mocking student IDs for aggregated report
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
    link.download = `Class_Video_Engagement_Report.csv`;
    link.click();
    document.body.removeChild(link);
  };

  const publishedCount = quizzes.filter((q) => q.status === 'published').length;
  const draftCount = quizzes.filter((q) => q.status === 'draft').length;

  return (
    <div className="space-y-10 animate-fade-in">
      {/* ── HEADER ── */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-near-black font-heading">
            Welcome back, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-muted mt-1 text-lg">
            Manage your quizzes and track student progress.
          </p>
        </div>
        <Link
          to="/quizzes/create"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-btn bg-green text-white font-semibold text-sm
                     shadow-md hover:bg-green/90 hover:-translate-y-0.5 transition-all duration-200"
        >
          <Plus size={18} />
          Create Quiz
        </Link>
      </header>

      {/* ── TAB NAVIGATION ── */}
      <div className="flex gap-2 p-1 bg-white/50 backdrop-blur-sm border border-border rounded-2xl w-fit">
        {[
          { id: 'overview', label: 'Overview', icon: ClipboardList },
          { id: 'videos', label: 'Video Analysis', icon: Video },
          { id: 'submissions', label: 'Submissions', icon: Users }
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
          {/* ── STAT CARDS ── */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {loading ? (
              Array(4)
                .fill(0)
                .map((_, i) => <StatCardSkeleton key={i} />)
            ) : (
              <>
                <div className="bg-white p-6 rounded-2xl border border-border shadow-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-lg bg-green/10 text-green flex items-center justify-center">
                      <ClipboardList size={16} />
                    </div>
                    <p className="text-xs font-bold text-muted uppercase tracking-wider">Total Quizzes</p>
                  </div>
                  <p className="text-4xl font-bold text-near-black">{quizzes.length}</p>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-border shadow-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-lg bg-green/10 text-green flex items-center justify-center">
                      <CheckCircle2 size={16} />
                    </div>
                    <p className="text-xs font-bold text-muted uppercase tracking-wider">Published</p>
                  </div>
                  <p className="text-4xl font-bold text-green">{publishedCount}</p>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-border shadow-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-lg bg-amber/10 text-amber flex items-center justify-center">
                      <Clock size={16} />
                    </div>
                    <p className="text-xs font-bold text-muted uppercase tracking-wider">Drafts</p>
                  </div>
                  <p className="text-4xl font-bold text-amber">{draftCount}</p>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-border shadow-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-lg bg-pale text-near-black flex items-center justify-center">
                      <TrendingUp size={16} />
                    </div>
                    <p className="text-xs font-bold text-muted uppercase tracking-wider">Submissions</p>
                  </div>
                  <p className="text-4xl font-bold text-near-black">{activity.length}</p>
                </div>
              </>
            )}
          </section>

          {/* ── QUIZ TABLE ── */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-near-black font-heading flex items-center gap-2">
                <BookOpen size={20} className="text-green" />
                My Quizzes
              </h2>
              <Link
                to="/quizzes"
                className="text-green text-sm font-bold flex items-center gap-1 hover:underline"
              >
                View All <ChevronRight size={14} />
              </Link>
            </div>

            <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
              {loading ? (
                <div className="divide-y divide-border">
                  {Array(4).fill(0).map((_, i) => <RowSkeleton key={i} />)}
                </div>
              ) : quizzes.length === 0 ? (
                <div className="py-16 text-center">
                  <ClipboardList size={40} className="mx-auto text-muted opacity-20 mb-4" />
                  <p className="text-muted font-medium">No quizzes yet.</p>
                  <Link
                    to="/quizzes/create"
                    className="mt-3 inline-block text-sm font-bold text-green hover:underline"
                  >
                    Create your first quiz →
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {quizzes.slice(0, 8).map((quiz) => (
                    <Link
                      key={quiz.id}
                      to={`/quizzes/${quiz.id}`}
                      className="flex items-center gap-4 px-6 py-4 hover:bg-pale/50 transition-colors group"
                    >
                      <div className="w-10 h-10 rounded-xl bg-pale text-green flex items-center justify-center shrink-0">
                        <ClipboardList size={18} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-near-black truncate group-hover:text-green transition-colors">
                          {quiz.title}
                        </p>
                        <p className="text-xs text-muted mt-0.5">
                          {quiz.subject} · {quiz.questions?.length ?? 0} questions ·{' '}
                          {quiz.time_limit_minutes} min
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <StatusBadge status={quiz.status} />
                        <ChevronRight size={16} className="text-muted group-hover:text-green transition-colors" />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </section>
        </>
      )}

      {activeTab === 'videos' && (
        <section className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1">
              <h2 className="text-3xl font-bold text-near-black font-heading tracking-tight">Class Video Engagement</h2>
              <p className="text-muted">Monitor how your students are interacting with educational content.</p>
            </div>
            
            <button 
              onClick={handleDownloadVideoReport}
              className="flex items-center gap-2 px-6 py-3 bg-white border-2 border-border rounded-xl font-bold text-near-black hover:bg-cream transition-all group"
            >
              <Download size={18} className="group-hover:translate-y-0.5 transition-transform" />
              Export Class Data
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-border shadow-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-pale/30 border-b border-border">
                    <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-widest">Video Lesson</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-widest">Subject</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-widest text-center">Avg. Completion</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-widest">Total Watch Time</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-widest">Status</th>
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
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2 text-muted">
                          <Clock size={14} />
                          <span className="text-sm font-semibold">{video.watched}</span>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          video.completion > 80 ? 'bg-green/10 text-green' : 'bg-amber/10 text-amber'
                        }`}>
                          {video.completion > 80 ? 'High Engagement' : 'Needs Review'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-near-black p-8 rounded-[2rem] text-white flex justify-between items-center shadow-xl border border-white/5">
               <div>
                 <p className="text-xs font-bold text-green uppercase tracking-widest mb-2">Class Insight</p>
                 <h3 className="text-2xl font-bold font-heading text-white">92% Weekly Active Engagement</h3>
                 <p className="text-white/40 text-sm mt-2">Your students are 15% more active this week.</p>
               </div>
               <div className="hidden md:block">
                 <CheckCircle size={60} className="text-green opacity-20" />
               </div>
            </div>
            <div className="bg-green p-8 rounded-[2rem] text-white flex justify-between items-center shadow-xl">
               <div>
                 <p className="text-xs font-bold text-white/60 uppercase tracking-widest mb-2">Time Invested</p>
                 <h3 className="text-2xl font-bold font-heading">128 Total Hours Spent</h3>
                 <p className="text-white/70 text-sm mt-2">Across 24 video lessons.</p>
               </div>
               <div className="hidden md:block">
                 <Clock size={60} className="text-white opacity-20" />
               </div>
            </div>
          </div>
        </section>
      )}

      {(activeTab === 'overview' || activeTab === 'submissions') && (
        /* ── RECENT ACTIVITY ── */
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-near-black font-heading flex items-center gap-2">
            <Users size={20} className="text-green" />
            Recent Student Submissions
          </h2>

          <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
            {loading ? (
              <div className="divide-y divide-border">
                {Array(3).fill(0).map((_, i) => <RowSkeleton key={i} />)}
              </div>
            ) : activity.length === 0 ? (
              <div className="py-12 text-center">
                <TrendingUp size={36} className="mx-auto text-muted opacity-20 mb-3" />
                <p className="text-muted text-sm">No submissions yet.</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {activity.slice(0, activeTab === 'submissions' ? 20 : 6).map((item, i) => (
                  <div key={i} className="flex items-center gap-4 px-6 py-4 hover:bg-pale/30 transition-colors">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        item.score >= 70
                          ? 'bg-green/10 text-green'
                          : 'bg-red-50 text-red-500'
                      }`}
                    >
                      {item.score >= 70 ? (
                        <CheckCircle2 size={18} />
                      ) : (
                        <AlertCircle size={18} />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-near-black truncate">{item.title}</p>
                      <p className="text-xs text-muted mt-0.5">
                        {item.subject} ·{' '}
                        {new Date(item.date).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </p>
                    </div>
                    <span
                      className={`text-sm font-bold shrink-0 ${
                        item.score >= 70 ? 'text-green' : 'text-red-500'
                      }`}
                    >
                      {item.score.toFixed(0)}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
