import { useState, useEffect } from 'react';
import { ChapterCard } from '../../components/features/chapters/ChapterCard';
import { ChapterCardSkeleton } from '../../components/ui/Skeleton';
import { Search, Filter, BookOpen } from 'lucide-react';
import { chaptersApi } from '../../api/chapters.api';
import { useOfflineStore } from '../../store/offlineStore';
import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Chapter } from '../../types';


export function ChapterList() {
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSubject, setActiveSubject] = useState('All');
  const loadOfflineChapters = useOfflineStore(state => state.loadOfflineChapters);

  useEffect(() => {
    async function fetchChapters() {
      try {
        const data = await chaptersApi.getAll();
        setChapters(data);
        // Also sync offline chapters list
        await loadOfflineChapters();
      } catch (error) {
        console.error("Failed to fetch chapters:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchChapters();
  }, [loadOfflineChapters]);

  const subjects = ['All', ...new Set(chapters.map(c => c.subject))];
  
  const filteredChapters = chapters.filter(chapter => {
    const matchesSearch = 
      chapter.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      (chapter.summary?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);
    const matchesSubject = activeSubject === 'All' || chapter.subject === activeSubject;
    return matchesSearch && matchesSubject;
  });

  return (
    <div className="space-y-8 animate-fade-in">
      <header className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold text-near-black font-heading">My Audiobooks</h1>
            <p className="text-muted">Explore and learn from your textbook chapters converted into audiobooks.</p>
          </div>
          
          <Link 
            to="/chapters/upload"
            className="inline-flex items-center gap-2 px-6 py-3 bg-green text-white rounded-xl font-bold hover:shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <Plus size={20} />
            Create Audiobook
          </Link>
        </div>
        
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={20} />
            <input
              type="text"
              placeholder="Search chapters or topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white border border-border rounded-xl focus:ring-2 focus:ring-green/20 focus:border-green outline-none transition-all"
            />
          </div>
          
          <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
            {subjects.map(subject => (
              <button
                key={subject}
                onClick={() => setActiveSubject(subject)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all border ${
                  activeSubject === subject 
                    ? 'bg-green text-white border-green shadow-sm' 
                    : 'bg-white text-muted border-border hover:border-green/50'
                }`}
              >
                {subject}
              </button>
            ))}
          </div>
        </div>
      </header>

      {filteredChapters.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading 
            ? Array(6).fill(0).map((_, i) => <ChapterCardSkeleton key={i} />)
            : filteredChapters.map(chapter => (
                <ChapterCard key={chapter.id} chapter={chapter} />
              ))
          }
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 text-center bg-white rounded-3xl border-2 border-dashed border-border shadow-sm">
          <div className="w-20 h-20 bg-pale rounded-3xl flex items-center justify-center mb-6 text-green animate-bounce-subtle">
            <BookOpen size={40} />
          </div>
          <h3 className="text-2xl font-bold text-near-black font-heading">Start Your Library</h3>
          <p className="text-muted mt-3 max-w-sm mx-auto leading-relaxed">
            You haven't converted any chapters yet. Upload a photo or PDF of your textbook to create your first AI audiobook.
          </p>
          <Link 
            to="/chapters/upload"
            className="mt-8 inline-flex items-center gap-2 px-8 py-3.5 bg-green text-white rounded-xl font-bold hover:shadow-xl transition-all transform hover:-translate-y-1"
          >
            <Plus size={20} />
            Upload Your First Chapter
          </Link>
          {searchQuery && (
            <button 
              onClick={() => {setSearchQuery(''); setActiveSubject('All');}}
              className="mt-4 text-muted text-sm font-medium hover:text-green transition-colors"
            >
              Clear all filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}
