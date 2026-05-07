import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { quizzesApi } from '../../api/quizzes.api';
import type { Quiz } from '../../types';

import Skeleton from '../../components/ui/Skeleton';
import { Search, Filter, BookOpen, Clock, ChevronRight, Plus } from 'lucide-react';

const QuizLibrary: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('All');

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        setLoading(true);
        const data = await quizzesApi.list();
        setQuizzes(data);
      } catch (err: any) {
        setError(err.response?.data?.detail || 'Failed to load quizzes');
      } finally {
        setLoading(false);
      }
    };

    fetchQuizzes();
  }, []);

  const subjects = ['All', ...new Set(quizzes.map((q) => q.subject))];

  const filteredQuizzes = quizzes.filter((quiz) => {
    const matchesSearch = quiz.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          quiz.subject.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSubject = selectedSubject === 'All' || quiz.subject === selectedSubject;
    return matchesSearch && matchesSubject;
  });

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="text-red-500 mb-4">Error: {error}</div>
        <button 
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-green text-white rounded-lg hover:bg-green-dark transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-near-black mb-2">Quiz Library</h1>
          <p className="text-muted">Master your subjects through interactive challenges.</p>
        </div>
        
        {user?.role === 'teacher' && (
          <button
            onClick={() => navigate('/quizzes/create')}
            className="flex items-center gap-2 px-6 py-3 bg-green text-white rounded-xl font-semibold shadow-lg shadow-green/20 hover:bg-green-dark transition-all transform hover:-translate-y-0.5 active:scale-95"
          >
            <Plus className="w-5 h-5" />
            Create Quiz
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="relative flex-grow">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted w-5 h-5" />
          <input
            type="text"
            placeholder="Search by title or subject..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-green/20 focus:border-green transition-all"
          />
        </div>
        
        <div className="flex items-center gap-2 bg-white border border-border px-4 py-3 rounded-xl min-w-[200px]">
          <Filter className="text-muted w-5 h-5" />
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="bg-transparent focus:outline-none w-full text-near-black font-medium"
          >
            {subjects.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Quiz Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-white rounded-2xl p-6 border border-border">
              <Skeleton className="h-6 w-3/4 mb-4" />
              <Skeleton className="h-4 w-1/2 mb-6" />
              <div className="flex justify-between items-center mt-auto">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-10 w-24 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredQuizzes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredQuizzes.map((quiz) => (
            <div 
              key={quiz.id}
              className="group bg-white rounded-2xl p-6 border border-border hover:border-green hover:shadow-xl hover:shadow-green/5 transition-all flex flex-col"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="p-2 bg-pale rounded-lg text-green">
                  <BookOpen className="w-6 h-6" />
                </div>
                <span className="text-xs font-bold uppercase tracking-wider px-2 py-1 bg-surface text-muted rounded-md">
                  {quiz.subject}
                </span>
              </div>
              
              <h3 className="text-xl font-bold text-near-black mb-2 group-hover:text-green transition-colors">
                {quiz.title}
              </h3>
              
              <div className="flex items-center gap-4 text-sm text-muted mb-6">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  <span>{quiz.time_limit_minutes}m</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4" />
                  <span>{quiz.questions.length} Questions</span>
                </div>
              </div>

              <button
                onClick={() => navigate(`/quizzes/${quiz.id}`)}
                className="mt-auto flex items-center justify-center gap-2 w-full py-3 bg-surface text-near-black font-semibold rounded-xl group-hover:bg-green group-hover:text-white transition-all"
              >
                {user?.role === 'teacher' ? 'Edit Quiz' : 'Take Quiz'}
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-20 h-20 bg-pale rounded-full flex items-center justify-center mb-6">
            <Search className="w-10 h-10 text-green/40" />
          </div>
          <h3 className="text-2xl font-bold text-near-black mb-2">No quizzes found</h3>
          <p className="text-muted max-w-md">
            {searchTerm || selectedSubject !== 'All' 
              ? "We couldn't find any quizzes matching your filters. Try adjusting your search."
              : "There are no quizzes available for your tier yet. Check back soon!"}
          </p>
        </div>
      )}
    </div>
  );
};

export default QuizLibrary;
