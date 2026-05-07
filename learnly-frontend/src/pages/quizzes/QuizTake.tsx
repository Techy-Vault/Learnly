import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { quizzesApi } from '../../api/quizzes.api';
import type { Quiz, QuizQuestion, QuizResult } from '../../types';
import { Clock, ChevronLeft, ChevronRight, CheckCircle2, AlertCircle, Send } from 'lucide-react';
import Skeleton from '../../components/ui/Skeleton';

const QuizTake: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [startTime] = useState<number>(Date.now());

  const handleSubmit = useCallback(async () => {
    if (!quiz || isSubmitting) return;
    
    setIsSubmitting(true);
    try {
      const timeTaken = Math.floor((Date.now() - startTime) / 1000);
      const result = await quizzesApi.submit(quiz.id, answers, timeTaken);
      // Navigate to results with the attempt data
      navigate(`/quizzes/${quiz.id}/results`, { state: { result } });
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to submit quiz');
      setIsSubmitting(false);
    }
  }, [quiz, answers, startTime, navigate, isSubmitting]);

  useEffect(() => {
    const fetchQuiz = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const data = await quizzesApi.get(id);
        setQuiz(data);
        setAnswers(new Array(data.questions.length).fill(-1));
        setTimeLeft(data.time_limit_minutes * 60);
      } catch (err: any) {
        setError(err.response?.data?.detail || 'Failed to load quiz');
      } finally {
        setLoading(false);
      }
    };
    fetchQuiz();
  }, [id]);

  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0 || isSubmitting) {
      if (timeLeft === 0) handleSubmit();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => (prev !== null ? prev - 1 : null));
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, handleSubmit, isSubmitting]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleSelect = (optionIdx: number) => {
    const newAnswers = [...answers];
    newAnswers[currentIdx] = optionIdx;
    setAnswers(newAnswers);
  };

  if (loading) return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <Skeleton className="h-10 w-1/2 mb-8" />
      <div className="bg-white rounded-3xl p-8 border border-border shadow-sm">
        <Skeleton className="h-6 w-3/4 mb-10" />
        <div className="space-y-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
        </div>
      </div>
    </div>
  );

  if (error || !quiz) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6">
      <div className="w-16 h-16 bg-red/10 rounded-full flex items-center justify-center mb-6">
        <AlertCircle className="w-8 h-8 text-red" />
      </div>
      <h2 className="text-2xl font-bold text-near-black mb-2">Something went wrong</h2>
      <p className="text-muted mb-8">{error || "Quiz not found"}</p>
      <button 
        onClick={() => navigate('/quizzes')}
        className="px-6 py-3 bg-green text-white rounded-xl font-semibold"
      >
        Back to Library
      </button>
    </div>
  );

  const currentQuestion = quiz.questions[currentIdx];
  const progress = ((currentIdx + 1) / quiz.questions.length) * 100;
  const isLastQuestion = currentIdx === quiz.questions.length - 1;
  const allAnswered = answers.every(a => a !== -1);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-near-black">{quiz.title}</h1>
          <p className="text-sm text-muted">{quiz.subject}</p>
        </div>
        
        <div className={`flex items-center gap-2 px-4 py-2 rounded-full font-mono font-bold text-lg border-2 ${
          (timeLeft || 0) < 60 ? 'bg-amber/10 border-amber text-amber animate-pulse' : 'bg-pale border-green/20 text-green'
        }`}>
          <Clock className="w-5 h-5" />
          {formatTime(timeLeft || 0)}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-10">
        <div className="flex justify-between text-sm font-bold text-muted mb-2">
          <span>Question {currentIdx + 1} of {quiz.questions.length}</span>
          <span>{Math.round(progress)}% Complete</span>
        </div>
        <div className="h-2 w-full bg-surface rounded-full overflow-hidden border border-border">
          <div 
            className="h-full bg-green transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-[32px] p-8 md:p-12 border border-border shadow-xl shadow-near-black/5 mb-8 relative overflow-hidden">
        {/* Subtle background decoration */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-pale rounded-full opacity-50 blur-3xl" />
        
        <h2 className="text-xl md:text-2xl font-bold text-near-black mb-10 relative z-10 leading-tight">
          {currentQuestion.question}
        </h2>

        <div className="space-y-4 relative z-10">
          {currentQuestion.options.map((option, idx) => (
            <button
              key={idx}
              onClick={() => handleSelect(idx)}
              className={`w-full flex items-center justify-between p-5 rounded-2xl border-2 text-left transition-all group ${
                answers[currentIdx] === idx
                  ? 'bg-green text-white border-green shadow-lg shadow-green/20'
                  : 'bg-cream/50 border-border hover:border-green/40 hover:bg-white text-body'
              }`}
            >
              <div className="flex items-center gap-4">
                <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm border-2 ${
                  answers[currentIdx] === idx ? 'bg-white/20 border-white' : 'bg-white border-border text-muted group-hover:border-green/40'
                }`}>
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="font-semibold text-lg">{option}</span>
              </div>
              {answers[currentIdx] === idx && <CheckCircle2 className="w-6 h-6" />}
            </button>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between gap-4">
        <button
          disabled={currentIdx === 0}
          onClick={() => setCurrentIdx(prev => prev - 1)}
          className="flex items-center gap-2 px-6 py-3 font-bold text-near-black disabled:opacity-30 disabled:cursor-not-allowed hover:text-green transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
          Previous
        </button>

        <div className="flex gap-4">
          {!isLastQuestion ? (
            <button
              disabled={answers[currentIdx] === -1}
              onClick={() => setCurrentIdx(prev => prev + 1)}
              className="flex items-center gap-2 px-8 py-3 bg-green text-white rounded-xl font-bold shadow-lg shadow-green/20 hover:bg-green-dark transition-all transform hover:-translate-y-0.5 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              Next Question
              <ChevronRight className="w-5 h-5" />
            </button>
          ) : (
            <button
              disabled={!allAnswered || isSubmitting}
              onClick={handleSubmit}
              className="flex items-center gap-2 px-8 py-3 bg-near-black text-white rounded-xl font-bold shadow-lg hover:bg-black transition-all transform hover:-translate-y-0.5 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Quiz'}
              <Send className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuizTake;
