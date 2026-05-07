import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ChevronLeft,
  Play,
  Pause,
  MessageSquare,
  Clock,
  BookOpen,
  CheckCircle2,
  Video,
  Download,
  Trash2,
  Loader2
} from 'lucide-react';
import { SUBJECT_COLORS } from '../../utils/constants';
import { Skeleton } from '../../components/ui/Skeleton';
import { chaptersApi } from '../../api/chapters.api';
import { youtubeApi } from '../../api/youtube.api';
import type { YoutubeVideo as YouTubeVideo } from '../../types';

import { useLumiStore } from '../../store/lumiStore';
import { useAudioStore } from '../../store/audioStore';
import { useOfflineStore } from '../../store/offlineStore';
import type { Chapter } from '../../types';

export function ChapterDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [videos, setVideos] = useState<YouTubeVideo[]>([]);
  const { setChapterContext } = useLumiStore();
  
  const { currentChapter, isPlaying, playChapter, pause, resume } = useAudioStore();
  const { offlineChapters, downloadChapter, removeOfflineChapter } = useOfflineStore();
  const [isDownloading, setIsDownloading] = useState(false);

  const isOfflineAvailable = chapter ? offlineChapters.some(c => c.id === chapter.id) : false;
  const isCurrentPlaying = currentChapter?.id === chapter?.id;

  useEffect(() => {
    async function fetchChapter() {
      if (!id) return;
      setLoading(true);
      try {
        const data = await chaptersApi.getById(id);
        setChapter(data);
        setChapterContext(data);
        
        // Fetch supplementary videos
        const videoData = await youtubeApi.search(`${data.subject} ${data.title} lesson`);
        setVideos(videoData);
      } catch (error) {
        console.error('Failed to fetch chapter:', error);
        navigate('/chapters');
      } finally {
        setLoading(false);
      }
    }
    
    fetchChapter();
  }, [id, navigate, setChapterContext]);

  const handlePlayToggle = () => {
    if (!chapter) return;
    if (isCurrentPlaying) {
      isPlaying ? pause() : resume();
    } else {
      playChapter(chapter);
    }
  };

  const handleDownload = async () => {
    if (!chapter || isDownloading) return;
    setIsDownloading(true);
    try {
      await downloadChapter(chapter);
    } finally {
      setIsDownloading(false);
    }
  };

  if (loading || !chapter) {
    return (
      <div className="space-y-8 animate-fade-in">
        <Skeleton className="h-8 w-24" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-64 w-full rounded-2xl" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  const subjectColorConfig = SUBJECT_COLORS[chapter.subject as keyof typeof SUBJECT_COLORS] || { text: '#40916C', bg: '#E8F5EF' };
  const subjectColor = subjectColorConfig.text;

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center text-muted hover:text-near-black font-semibold transition-colors"
      >
        <ChevronLeft size={20} className="mr-1" />
        Back to Chapters
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* ── LEFT COL: CONTENT ── */}
        <div className="lg:col-span-2 space-y-8">
          <header className="space-y-4">
            <div className="flex items-center gap-3">
              <span 
                className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider"
                style={{ background: `${subjectColor}15`, color: subjectColor }}
              >
                {chapter.subject}
              </span>
              <div className="flex items-center text-muted text-sm font-medium">
                <Clock size={14} className="mr-1" />
                {chapter.estimated_minutes} min duration
              </div>
              {isOfflineAvailable && (
                <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full bg-green/10 text-green">
                  <CheckCircle2 size={10} />
                  Offline Ready
                </span>
              )}
            </div>
            
            <h1 className="text-4xl font-bold text-near-black font-heading leading-tight">
              {chapter.title}
            </h1>
            
            <p className="text-lg text-body leading-relaxed">
              {chapter.summary}
            </p>
          </header>

          {/* Audiobook Player Area */}
          <div className="bg-near-black rounded-3xl p-8 text-white relative overflow-hidden group shadow-2xl">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <BookOpen size={160} />
            </div>
            
            <div className="relative z-10 space-y-8">
              <div className="flex justify-between items-start">
                <div className="space-y-2">
                  <h3 className="text-amber font-bold uppercase tracking-widest text-xs">Audiobook Chapter</h3>
                  <p className="text-2xl font-bold font-heading">Listen to the Explanation</p>
                </div>
                
                <div className="flex gap-2">
                  {isOfflineAvailable ? (
                    <button 
                      onClick={() => removeOfflineChapter(chapter.id)}
                      className="p-3 bg-white/5 hover:bg-red-500/10 text-white/40 hover:text-red-500 rounded-xl transition-all"
                      title="Remove from offline"
                    >
                      <Trash2 size={20} />
                    </button>
                  ) : (
                    <button 
                      onClick={handleDownload}
                      disabled={isDownloading}
                      className="p-3 bg-white/5 hover:bg-white/10 text-white/40 hover:text-white rounded-xl transition-all disabled:opacity-50"
                      title="Download for offline"
                    >
                      {isDownloading ? <Loader2 size={20} className="animate-spin text-green" /> : <Download size={20} />}
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-6">
                <button 
                  onClick={handlePlayToggle}
                  className="w-20 h-20 bg-green hover:bg-green-dark rounded-full flex items-center justify-center transition-all shadow-lg hover:scale-105 active:scale-95"
                >
                  {isCurrentPlaying && isPlaying ? (
                    <Pause fill="white" size={32} />
                  ) : (
                    <Play fill="white" size={32} className="ml-1" />
                  )}
                </button>
                
                <div className="flex-1 space-y-3">
                  <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                    {isCurrentPlaying ? (
                      <div className="h-full bg-green transition-all" style={{ width: '0%' }} /> // Progress is handled by global player
                    ) : (
                      <div className="h-full bg-white/5 w-0" />
                    )}
                  </div>
                  <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest opacity-40">
                    <span>{isCurrentPlaying ? 'Now Playing' : 'Not Playing'}</span>
                    <span>{chapter.estimated_minutes}:00</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── SUPPLEMENTARY VIDEOS ── */}
          {videos.length > 0 && (
            <section className="space-y-6">
              <div className="flex items-center gap-2">
                <Video size={20} className="text-near-black" />
                <h2 className="text-2xl font-bold text-near-black font-heading">Supplementary Videos</h2>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {videos.map((video) => (
                  <a 
                    key={video.id} 
                    href={`https://www.youtube.com/watch?v=${video.id}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="group space-y-3"
                  >
                    <div className="aspect-video rounded-2xl overflow-hidden bg-pale relative">
                      <img 
                        src={video.thumbnail} 
                        alt={video.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-near-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center text-near-black shadow-xl">
                          <Play size={20} fill="currentColor" />
                        </div>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-bold text-near-black leading-snug line-clamp-2 group-hover:text-green transition-colors">
                        {video.title}
                      </h4>
                      <p className="text-xs text-muted mt-1">{video.channel}</p>
                    </div>
                  </a>
                ))}
              </div>
            </section>
          )}

          {/* Tier Upsell or Chapter Info */}
          <div className="bg-sage/10 p-6 rounded-2xl border border-sage/20 flex gap-4">
            <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center text-green shrink-0">
              <MessageSquare size={24} />
            </div>
            <div>
              <h4 className="font-bold text-near-black font-heading">Stuck on a concept?</h4>
              <p className="text-sm text-body mt-1">
                Lumi is ready to explain any part of this chapter in your local language.
              </p>
              <Link 
                to="/lumi" 
                className="inline-flex items-center mt-3 text-green font-bold text-sm hover:underline"
              >
                Chat with Lumi now <ArrowRight size={14} className="ml-1" />
              </Link>
            </div>
          </div>
        </div>

        {/* ── RIGHT COL: TOPICS & ACTIONS ── */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-border shadow-card overflow-hidden">
            <div className="p-6 border-b border-border bg-pale/30">
              <h3 className="font-bold text-near-black font-heading">Chapter Curriculum</h3>
              <p className="text-xs text-muted mt-1">{chapter.topics?.length || 0} core topics to master</p>
            </div>
            
            <div className="divide-y divide-border">
              {chapter.topics?.map((topic: any, idx: number) => (
                <div key={topic.id} className="p-4 flex items-start gap-3 hover:bg-cream/50 transition-colors cursor-pointer group">
                  <div className="mt-0.5 shrink-0">
                    {topic.completed ? (
                      <CheckCircle2 size={18} className="text-green" />
                    ) : (
                      <div className="w-[18px] h-[18px] rounded-full border-2 border-border group-hover:border-green transition-colors" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className={`text-sm font-semibold ${topic.completed ? 'text-near-black' : 'text-muted'}`}>
                      {idx + 1}. {topic.title}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <button 
              onClick={handlePlayToggle}
              className="w-full py-4 bg-green text-white rounded-xl font-bold shadow-lg hover:bg-green-dark transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2"
            >
              {isCurrentPlaying && isPlaying ? (
                <>
                  <Pause size={18} fill="white" />
                  Pause Audiobook
                </>
              ) : (
                <>
                  <Play size={18} fill="white" />
                  {isCurrentPlaying ? 'Resume Audiobook' : 'Play Audiobook'}
                </>
              )}
            </button>
            <Link 
              to="/lumi"
              className="w-full py-4 bg-white text-near-black border-2 border-border rounded-xl font-bold hover:bg-cream transition-all flex items-center justify-center gap-2"
            >
              <MessageSquare size={18} />
              Discuss with Lumi
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function ArrowRight({ size, className }: { size: number, className?: string }) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}
