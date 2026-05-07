import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Trophy,
  BrainCircuit
} from 'lucide-react';
import { quizzesApi } from '../../api/quizzes.api';
import type { Quiz } from '../../types';
import { Skeleton } from '../../components/ui/Skeleton';

export const QuizPlayer: React.FC = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchQuiz = async () => {
      if (!quizId) return;
      try {
        const data = await quizzesApi.get(quizId);
        setQuiz(data);
        setAnswers(new Array(data.questions.length).fill(-1));
        setTimeLeft(data.time_limit_minutes * 60);
      } catch (err) {
        setError("Failed to load quiz. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchQuiz();
  }, [quizId]);

  useEffect(() => {
    if (!quiz || timeLeft <= 0 || submitting) return;
    
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [quiz, timeLeft, submitting]);

  const handleSelectOption = (optionIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestionIndex] = optionIndex;
    setAnswers(newAnswers);
  };

  const handleSubmit = async () => {
    if (!quiz || submitting) return;
    
    const unanswered = answers.filter(a => a === -1).length;
    if (unanswered > 0 && timeLeft > 0) {
      if (!confirm(`You have ${unanswered} unanswered questions. Submit anyway?`)) {
        return;
      }
    }

    setSubmitting(true);
    try {
      const timeTaken = (quiz.time_limit_minutes * 60) - timeLeft;
      const result = await quizzesApi.submit(quiz.id, answers, timeTaken);
      // Navigate to results page with data
      navigate(`/quizzes/results/${result.attempt_id}`, { state: { result } });
    } catch (err) {
      setError("Failed to submit quiz. Your progress might not be saved.");
      setSubmitting(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) return (
    <div className="max-w-3xl mx-auto py-12 px-6 space-y-8">
      <Skeleton className="h-8 w-1/4" />
      <Skeleton className="h-64 w-full rounded-3xl" />
      <div className="grid grid-cols-2 gap-4">
        <Skeleton className="h-16 w-full rounded-xl" />
        <Skeleton className="h-16 w-full rounded-xl" />
        <Skeleton className="h-16 w-full rounded-xl" />
        <Skeleton className="h-16 w-full rounded-xl" />
      </div>
    </div>
  );

  if (error || !quiz) return (
    <div className="max-w-md mx-auto py-20 text-center space-y-4">
      <AlertCircle size={48} className="mx-auto text-red-500" />
      <h2 className="text-2xl font-bold">{error || "Quiz not found"}</h2>
      <button 
        onClick={() => navigate(-1)}
        className="px-6 py-2 bg-near-black text-white rounded-full font-bold"
      >
        Go Back
      </button>
    </div>
  );

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / quiz.questions.length) * 100;

  return (
    <div className="max-w-4xl mx-auto py-8 px-6 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-pale rounded-full transition-colors"
          >
            <ChevronLeft size={24} />
          </button>
          <div>
            <h1 className="text-xl font-bold font-heading">{quiz.title}</h1>
            <p className="text-xs text-muted font-bold uppercase tracking-widest">
              Question {currentQuestionIndex + 1} of {quiz.questions.length}
            </p>
          </div>
        </div>

        <div className={`flex items-center gap-2 px-4 py-2 rounded-full font-mono font-bold border-2 ${
          timeLeft < 60 ? 'bg-red-50 border-red-200 text-red-600 animate-pulse' : 'bg-pale border-border'
        }`}>
          <Clock size={18} />
          {formatTime(timeLeft)}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-2 w-full bg-border rounded-full mb-12 overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          className="h-full bg-green"
        />
      </div>

      {/* Question Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestionIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="space-y-8"
        >
          <div className="p-8 md:p-12 bg-white rounded-[2rem] border-2 border-border shadow-card">
            <h2 className="text-2xl md:text-3xl font-bold text-near-black leading-tight">
              {currentQuestion.question}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = answers[currentQuestionIndex] === idx;
              return (
                <button
                  key={idx}
                  onClick={() => handleSelectOption(idx)}
                  className={`p-6 rounded-2xl border-2 text-left transition-all group relative overflow-hidden
                    ${isSelected 
                      ? 'border-green bg-pale ring-4 ring-green/10' 
                      : 'border-border bg-white hover:border-muted'}`}
                >
                  <div className="flex items-center gap-4 relative z-10">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shrink-0
                      ${isSelected ? 'bg-green text-white' : 'bg-pale text-muted group-hover:bg-border'}`}>
                      {String.fromCharCode(65 + idx)}
                    </div>
                    <span className={`font-bold text-lg ${isSelected ? 'text-green' : 'text-body'}`}>
                      {option}
                    </span>
                  </div>
                  {isSelected && (
                    <motion.div 
                      layoutId="check"
                      className="absolute right-6 top-1/2 -translate-y-1/2 text-green"
                    >
                      <CheckCircle2 size={24} />
                    </motion.div>
                  )}
                </button>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Footer Navigation */}
      <div className="fixed bottom-0 left-0 right-0 p-6 bg-white/80 backdrop-blur-xl border-t border-border z-20">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button
            onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
            disabled={currentQuestionIndex === 0}
            className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-muted hover:text-near-black disabled:opacity-30 transition-colors"
          >
            <ChevronLeft size={20} />
            Previous
          </button>

          {currentQuestionIndex === quiz.questions.length - 1 ? (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex items-center gap-2 px-8 py-3 bg-green text-white rounded-xl font-bold shadow-lg shadow-green/20 hover:bg-green-dark transition-all hover:-translate-y-1"
            >
              {submitting ? "Submitting..." : "Finish Quiz"}
              <Trophy size={20} />
            </button>
          ) : (
            <button
              onClick={() => setCurrentQuestionIndex(prev => Math.min(quiz.questions.length - 1, prev + 1))}
              className="flex items-center gap-2 px-8 py-3 bg-near-black text-white rounded-xl font-bold hover:bg-black transition-all hover:-translate-y-1"
            >
              Next Question
              <ChevronRight size={20} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
