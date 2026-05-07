import React, { useState } from 'react';
import { X, Target, Star, CheckCircle2, Trophy, Loader2, Sparkles } from 'lucide-react';
import type { BountyCreate } from '../../../api/bounties.api';

interface CreateBountyModalProps {
  studentId: string;
  onClose: () => void;
  onSubmit: (data: BountyCreate) => Promise<void>;
}

const CreateBountyModal: React.FC<CreateBountyModalProps> = ({ studentId, onClose, onSubmit }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<BountyCreate>({
    student_id: studentId,
    title: '',
    description: '',
    requirement_type: 'quiz_score',
    requirement_value: 80,
    subject: '',
    reward_text: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(formData);
      onClose();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-near-black/60 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg bg-cream border border-border rounded-[32px] overflow-hidden shadow-2xl animate-scale-in">
        {/* Header Decor */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green via-sage to-green" />
        
        {/* Header */}
        <div className="flex items-center justify-between p-8 pb-4">
          <div>
            <h2 className="text-2xl font-bold text-near-black font-heading flex items-center gap-2">
              Set a Learning Goal <Sparkles className="text-amber-500" size={20} />
            </h2>
            <p className="text-muted mt-1">Motivate your child with academic rewards</p>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 rounded-full hover:bg-near-black/5 text-muted hover:text-near-black transition-all"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 pt-4 space-y-6">
          {/* Title */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-near-black/40 uppercase tracking-widest ml-1">Goal Title</label>
            <input
              type="text"
              required
              placeholder="e.g. Master Biology Basics"
              className="w-full bg-white border border-border rounded-2xl px-5 py-4 text-near-black placeholder:text-muted/40 focus:outline-none focus:border-green focus:ring-4 focus:ring-green/5 transition-all"
              value={formData.title}
              onChange={e => setFormData({...formData, title: e.target.value})}
            />
          </div>

          <div className="space-y-3">
            <label className="text-xs font-bold text-near-black/40 uppercase tracking-widest ml-1">Requirement Type</label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'quiz_score', icon: Target, label: 'Quiz Score' },
                { id: 'total_xp', icon: Star, label: 'XP Goal' },
                { id: 'quizzes_count', icon: CheckCircle2, label: 'Quiz Count' },
              ].map(type => (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setFormData({...formData, requirement_type: type.id as any})}
                  className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all ${
                    formData.requirement_type === type.id 
                      ? `bg-pale border-green text-green shadow-sm`
                      : 'bg-white border-border text-muted hover:border-border-mid'
                  }`}
                >
                  <type.icon className={formData.requirement_type === type.id ? 'w-6 h-6' : 'w-6 h-6 opacity-40'} />
                  <span className="text-[10px] font-bold uppercase tracking-tight">{type.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-near-black/40 uppercase tracking-widest ml-1">Target Value</label>
              <div className="relative">
                <input
                  type="number"
                  required
                  className="w-full bg-white border border-border rounded-2xl px-5 py-4 text-near-black focus:outline-none focus:border-green focus:ring-4 focus:ring-green/5 transition-all"
                  value={formData.requirement_value}
                  onChange={e => setFormData({...formData, requirement_value: parseInt(e.target.value)})}
                />
                <span className="absolute right-5 top-1/2 -translate-y-1/2 text-sm font-bold text-muted uppercase">
                  {formData.requirement_type === 'quiz_score' ? '%' : formData.requirement_type === 'total_xp' ? 'XP' : 'Quizzes'}
                </span>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-near-black/40 uppercase tracking-widest ml-1">Subject</label>
              <select
                className="w-full bg-white border border-border rounded-2xl px-5 py-4 text-near-black focus:outline-none focus:border-green focus:ring-4 focus:ring-green/5 transition-all appearance-none cursor-pointer"
                value={formData.subject}
                onChange={e => setFormData({...formData, subject: e.target.value})}
              >
                <option value="">All Subjects</option>
                <option value="Mathematics">Mathematics</option>
                <option value="Science">Science</option>
                <option value="History">History</option>
                <option value="English">English</option>
              </select>
            </div>
          </div>

          {/* Reward */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-near-black/40 uppercase tracking-widest ml-1 flex items-center gap-1.5">
              <Trophy className="w-3 h-3 text-amber-500" /> Reward for Completion
            </label>
            <input
              type="text"
              placeholder="e.g. 1 hour of extra gaming time"
              className="w-full bg-amber-50/30 border border-amber-200/50 rounded-2xl px-5 py-4 text-near-black placeholder:text-amber-800/20 focus:outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-500/5 transition-all"
              value={formData.reward_text || ''}
              onChange={e => setFormData({...formData, reward_text: e.target.value})}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green hover:bg-green-dark disabled:opacity-50 text-white rounded-2xl py-4 font-bold text-lg shadow-xl shadow-green/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 mt-4"
          >
            {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Activate Bounty'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateBountyModal;
