import React, { useState } from 'react';
import { useToastStore } from '../../store/toastStore';
import { useAuthStore } from '../../store/authStore';
import { useNavigate } from 'react-router-dom';
import { quizzesApi } from '../../api/quizzes.api';
import type { QuizQuestion, Tier } from '../../types';

import { Sparkles, Trash2, Plus, Save, ArrowLeft, BrainCircuit, Loader2, CheckCircle2 } from 'lucide-react';

const QuizCreate: React.FC = () => {
  const navigate = useNavigate();
  
  // Generation Settings
  const { addToast } = useToastStore();
  const [topic, setTopic] = useState('');
  const [subject, setSubject] = useState('');
  const [count, setCount] = useState(5);
  const [tier, setTier] = useState<Tier>('sprout');
  
  // Quiz Metadata
  const [title, setTitle] = useState('');
  const [timeLimit, setTimeLimit] = useState(10);
  
  // Questions State
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic || !subject) return;

    setIsGenerating(true);
    setError(null);
    try {
      const generated = await quizzesApi.generateAI(topic, subject, count, tier);
      if (!generated || generated.length === 0) {
        throw new Error('Lumi could not generate questions for this topic. Try a broader subject.');
      }
      setQuestions(generated);
      setTitle(`${topic} Assessment`);
      addToast('Questions generated successfully!', 'success');
    } catch (err: any) {
      const msg = err.response?.data?.detail || err.message || 'Failed to generate questions. Please try again.';
      setError(msg);
      addToast(msg, 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!title || questions.length === 0) return;

    setIsSaving(true);
    setError(null);
    try {
      await quizzesApi.create({
        title,
        subject,
        questions,
        time_limit_minutes: timeLimit,
        target_tier: tier,
        status: 'published'
      });
      navigate('/quizzes');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to save quiz.');
    } finally {
      setIsSaving(false);
    }
  };

  const updateQuestion = (idx: number, field: keyof QuizQuestion, value: any) => {
    const updated = [...questions];
    updated[idx] = { ...updated[idx], [field]: value };
    setQuestions(updated);
  };

  const updateOption = (qIdx: number, optIdx: number, value: string) => {
    const updated = [...questions];
    updated[qIdx].options[optIdx] = value;
    setQuestions(updated);
  };

  const removeQuestion = (idx: number) => {
    setQuestions(questions.filter((_, i) => i !== idx));
  };

  const addQuestion = () => {
    setQuestions([...questions, {
      question: 'New Question',
      options: ['Option A', 'Option B', 'Option C', 'Option D'],
      correct_index: 0,
      explanation: ''
    }]);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button 
          onClick={() => navigate('/quizzes')}
          className="flex items-center gap-2 text-muted hover:text-green font-semibold transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Library
        </button>
        
        {questions.length > 0 && (
          <button
            onClick={handleSave}
            disabled={isSaving || !title}
            className="flex items-center gap-2 px-6 py-3 bg-green text-white rounded-xl font-bold shadow-lg shadow-green/20 hover:bg-green-dark disabled:opacity-50 transition-all"
          >
            {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            Publish Quiz
          </button>
        )}
      </div>

      <div className="mb-12">
        <h1 className="text-4xl font-black text-near-black mb-2">Create New Quiz</h1>
        <p className="text-muted">Use AI to generate questions or create them manually.</p>
      </div>

      {error && (
        <div className="mb-8 p-4 bg-red/10 border border-red/20 rounded-xl text-red font-semibold flex items-center gap-3">
          <Trash2 className="w-5 h-5" />
          {error}
        </div>
      )}

      {/* Phase 1: Generation Settings */}
      {questions.length === 0 ? (
        <div className="bg-white rounded-[32px] p-8 md:p-12 border border-border shadow-xl shadow-near-black/5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-pale rounded-full blur-[100px] opacity-60 -mr-32 -mt-32" />
          
          <form onSubmit={handleGenerate} className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="col-span-2 md:col-span-1">
              <label className="block text-sm font-bold text-near-black mb-2 uppercase tracking-wider">Topic</label>
              <input
                type="text"
                required
                placeholder="e.g. Photosynthesis, Newton's Laws"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full px-5 py-4 bg-cream/50 border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-green/20 focus:border-green transition-all"
              />
            </div>

            <div className="col-span-2 md:col-span-1">
              <label className="block text-sm font-bold text-near-black mb-2 uppercase tracking-wider">Subject</label>
              <input
                type="text"
                required
                placeholder="e.g. Biology, Physics"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-5 py-4 bg-cream/50 border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-green/20 focus:border-green transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-near-black mb-2 uppercase tracking-wider">Question Count</label>
              <select
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                className="w-full px-5 py-4 bg-cream/50 border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-green/20 focus:border-green transition-all appearance-none"
              >
                {[5, 10, 15, 20].map(c => <option key={c} value={c}>{c} Questions</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-near-black mb-2 uppercase tracking-wider">Target Tier</label>
              <select
                value={tier}
                onChange={(e) => setTier(e.target.value as Tier)}
                className="w-full px-5 py-4 bg-cream/50 border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-green/20 focus:border-green transition-all appearance-none uppercase font-bold"
              >
                <option value="sprout">Sprout (Primary)</option>
                <option value="scholar">Scholar (Middle)</option>
                <option value="achiever">Achiever (High)</option>
                <option value="builder">Builder (Engineering)</option>
              </select>
            </div>

            <div className="col-span-2 pt-4">
              <button
                type="submit"
                disabled={isGenerating}
                className="w-full py-5 bg-near-black text-white rounded-3xl font-black text-xl flex items-center justify-center gap-3 hover:bg-black transition-all transform hover:-translate-y-1 shadow-2xl disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-8 h-8 animate-spin" />
                    Lumi is brainstorming...
                  </>
                ) : (
                  <>
                    <BrainCircuit className="w-8 h-8" />
                    Generate with Lumi AI
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      ) : (
        /* Phase 2: Review & Metadata */
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Metadata Bar */}
          <div className="bg-white p-8 rounded-3xl border border-border shadow-sm grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-muted mb-2 uppercase tracking-wider">Quiz Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-3 bg-cream/30 border border-border rounded-xl focus:border-green outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-muted mb-2 uppercase tracking-wider">Time Limit (Minutes)</label>
              <input
                type="number"
                value={timeLimit}
                onChange={(e) => setTimeLimit(Number(e.target.value))}
                className="w-full px-4 py-3 bg-cream/30 border border-border rounded-xl focus:border-green outline-none"
              />
            </div>
          </div>

          {/* Questions List */}
          <div className="space-y-6">
            {questions.map((q, qIdx) => (
              <div key={qIdx} className="bg-white p-8 rounded-[32px] border border-border hover:border-green/30 transition-all relative group">
                <button 
                  onClick={() => removeQuestion(qIdx)}
                  className="absolute top-8 right-8 p-2 text-muted hover:text-red hover:bg-red/10 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                >
                  <Trash2 className="w-5 h-5" />
                </button>

                <div className="mb-6">
                  <span className="inline-block text-xs font-black text-green uppercase tracking-[0.2em] mb-4">Question {qIdx + 1}</span>
                  <textarea
                    value={q.question}
                    onChange={(e) => updateQuestion(qIdx, 'question', e.target.value)}
                    className="w-full text-xl font-bold text-near-black bg-transparent border-none focus:ring-0 resize-none p-0"
                    rows={2}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {q.options.map((opt, oIdx) => (
                    <div key={oIdx} className="relative">
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => updateOption(qIdx, oIdx, e.target.value)}
                        className={`w-full pl-12 pr-4 py-4 rounded-2xl border-2 transition-all outline-none ${
                          q.correct_index === oIdx 
                            ? 'border-green bg-pale/30 text-near-black font-bold' 
                            : 'border-border bg-cream/30 text-body'
                        }`}
                      />
                      <button
                        onClick={() => updateQuestion(qIdx, 'correct_index', oIdx)}
                        className={`absolute left-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                          q.correct_index === oIdx ? 'bg-green text-white' : 'bg-white border border-border text-muted hover:border-green'
                        }`}
                      >
                        {q.correct_index === oIdx ? <CheckCircle2 className="w-4 h-4" /> : oIdx + 1}
                      </button>
                    </div>
                  ))}
                </div>

                {/* Explanation Field */}
                <div className="mt-6 pt-6 border-t border-border/50">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="w-4 h-4 text-green" />
                    <span className="text-xs font-black text-muted uppercase tracking-[0.1em]">Lumi's Explanation</span>
                  </div>
                  <textarea
                    value={q.explanation || ''}
                    onChange={(e) => updateQuestion(qIdx, 'explanation', e.target.value)}
                    placeholder="Provide a friendly explanation for why this answer is correct..."
                    className="w-full px-5 py-4 bg-pale/10 border border-border rounded-2xl focus:border-green outline-none text-sm leading-relaxed italic text-body resize-none transition-all focus:bg-white"
                    rows={2}
                  />
                </div>
              </div>
            ))}

            <button
              onClick={addQuestion}
              className="w-full py-6 border-2 border-dashed border-border rounded-[32px] text-muted hover:text-green hover:border-green hover:bg-pale/10 transition-all flex items-center justify-center gap-2 font-bold"
            >
              <Plus className="w-6 h-6" />
              Add Question
            </button>
          </div>
        </div>
      )}

      {/* Floating Action Bar */}
      {questions.length > 0 && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-near-black/90 backdrop-blur-xl px-8 py-4 rounded-full border border-white/10 shadow-2xl flex items-center gap-8 z-50">
          <div className="flex items-center gap-3 text-white">
            <Sparkles className="w-5 h-5 text-green" />
            <span className="font-bold">{questions.length} Questions</span>
          </div>
          <div className="w-[1px] h-6 bg-white/20" />
          <button
            onClick={() => setQuestions([])}
            className="text-white/60 hover:text-white font-bold transition-colors"
          >
            Start Over
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving || !title}
            className="px-6 py-2 bg-green text-white rounded-full font-black hover:bg-green-dark transition-all disabled:opacity-50"
          >
            {isSaving ? 'Publishing...' : 'Publish Quiz'}
          </button>
        </div>
      )}
    </div>
  );
};

export default QuizCreate;
