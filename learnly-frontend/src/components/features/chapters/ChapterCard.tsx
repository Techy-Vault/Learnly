import { BookOpen, Clock, ChevronRight, Download, CheckCircle2, Trash2, CloudOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SUBJECT_COLORS } from '../../../utils/constants';
import { useOfflineStore } from '../../../store/offlineStore';
import { useState } from 'react';

import type { Chapter } from '../../../types';

interface ChapterCardProps {
  chapter: Chapter;
  variant?: 'compact' | 'full';
}

export function ChapterCard({ chapter, variant = 'full' }: ChapterCardProps) {
  const subjectColorConfig = SUBJECT_COLORS[chapter.subject as keyof typeof SUBJECT_COLORS] || { text: '#40916C', bg: '#E8F5EF' };
  const subjectColor = subjectColorConfig.text;
  
  const { offlineChapters, downloadChapter, removeOfflineChapter } = useOfflineStore();
  const [isDownloading, setIsDownloading] = useState(false);
  
  const isOfflineAvailable = offlineChapters.some(c => c.id === chapter.id);

  const handleDownload = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isDownloading) return;
    
    setIsDownloading(true);
    try {
      await downloadChapter(chapter);
    } catch (error) {
      console.error("Failed to download chapter:", error);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleRemove = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await removeOfflineChapter(chapter.id);
    } catch (error) {
      console.error("Failed to remove chapter:", error);
    }
  };

  if (variant === 'compact') {
    return (
      <Link 
        to={`/chapters/${chapter.id}`}
        className="flex items-center p-4 bg-white rounded-2xl border border-border shadow-sm hover:shadow-card transition-all group shrink-0 w-72"
      >
        <div 
          className="w-12 h-12 rounded-xl flex items-center justify-center mr-4"
          style={{ background: `${subjectColor}15`, color: subjectColor }}
        >
          {isOfflineAvailable ? <CloudOff size={24} /> : <BookOpen size={24} />}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-bold text-near-black truncate font-heading">{chapter.title}</h4>
          <p className="text-xs text-muted capitalize">{chapter.subject}</p>
        </div>
        <ChevronRight className="text-muted group-hover:text-green group-hover:translate-x-1 transition-all" size={20} />
      </Link>
    );
  }

  return (
    <div className="bg-white p-6 rounded-2xl border border-border shadow-card hover:shadow-xl transition-all flex flex-col h-full relative group">
      <div className="flex justify-between items-start mb-4">
        <div 
          className="w-12 h-12 rounded-xl flex items-center justify-center"
          style={{ background: `${subjectColor}15`, color: subjectColor }}
        >
          <BookOpen size={24} />
        </div>
        
        <div className="flex gap-2">
          {isOfflineAvailable ? (
            <button 
              onClick={handleRemove}
              className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              title="Remove from offline"
            >
              <Trash2 size={18} />
            </button>
          ) : (
            <button 
              onClick={handleDownload}
              disabled={isDownloading}
              className={`p-2 rounded-lg transition-all ${
                isDownloading 
                  ? 'bg-pale text-green animate-pulse' 
                  : 'text-muted hover:bg-pale hover:text-green'
              }`}
              title="Download for offline"
            >
              {isDownloading ? <Download size={18} className="animate-bounce" /> : <Download size={18} />}
            </button>
          )}
        </div>
      </div>
      
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-sage/10 text-near-black opacity-60">
            {chapter.subject}
          </span>
          {isOfflineAvailable && (
            <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-green/10 text-green">
              <CheckCircle2 size={10} />
              Offline Ready
            </span>
          )}
        </div>
        
        <h3 className="text-xl font-bold text-near-black mb-2 font-heading leading-tight line-clamp-2">
          {chapter.title}
        </h3>
        
        <p className="text-sm text-body line-clamp-3 mb-6">
          {chapter.summary || 'No summary available.'}
        </p>
      </div>

      <div className="pt-4 border-t border-border flex items-center justify-between mt-auto">
        <div className="flex items-center text-muted text-xs">
          <Clock size={14} className="mr-1" />
          {chapter.estimated_minutes} min
        </div>
        
        <Link
          to={`/chapters/${chapter.id}`}
          className="px-4 py-2 bg-green text-white rounded-lg text-sm font-semibold hover:bg-green-dark transition-colors flex items-center gap-2"
        >
          <span>Open Chapter</span>
          <ChevronRight size={16} />
        </Link>
      </div>
    </div>
  );
}
