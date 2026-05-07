import React from 'react';
import { Trophy, Target, Star, CheckCircle2, Clock, ChevronRight, Sparkles } from 'lucide-react';
import type { Bounty } from '../../../api/bounties.api';

interface BountyCardProps {
  bounty: Bounty;
  onClaim?: (id: string) => void;
  isParent?: boolean;
}

const BountyCard: React.FC<BountyCardProps> = ({ bounty, onClaim, isParent }) => {
  const getStatusConfig = () => {
    switch (bounty.status) {
      case 'active': 
        return { 
          color: 'text-amber-600 bg-amber-50 border-amber-100',
          dot: 'bg-amber-500'
        };
      case 'completed': 
        return { 
          color: 'text-green bg-pale border-sage/20',
          dot: 'bg-green'
        };
      case 'claimed': 
        return { 
          color: 'text-muted bg-surface border-border',
          dot: 'bg-muted'
        };
      default: 
        return { 
          color: 'text-muted bg-surface border-border',
          dot: 'bg-muted'
        };
    }
  };

  const getRequirementIcon = () => {
    switch (bounty.requirement_type) {
      case 'quiz_score': return <Target className="w-4 h-4" />;
      case 'total_xp': return <Star className="w-4 h-4" />;
      case 'quizzes_count': return <CheckCircle2 className="w-4 h-4" />;
      default: return <Trophy className="w-4 h-4" />;
    }
  };

  const getRequirementText = () => {
    switch (bounty.requirement_type) {
      case 'quiz_score': return `Score ${bounty.requirement_value}%+`;
      case 'total_xp': return `Reach ${bounty.requirement_value} XP`;
      case 'quizzes_count': return `Complete ${bounty.requirement_value} quizzes`;
      default: return '';
    }
  };

  const status = getStatusConfig();

  return (
    <div className="group relative overflow-hidden rounded-[24px] bg-white border border-border premium-shadow hover:shadow-2xl hover:border-green/30 transition-all duration-500 p-6 flex flex-col">
      {/* Visual Accent - Gradient Bar */}
      <div className={`absolute top-0 left-0 w-full h-1.5 opacity-80 ${
        bounty.status === 'completed' ? 'bg-gradient-to-r from-green to-sage' : 
        bounty.status === 'active' ? 'bg-gradient-to-r from-amber-400 to-amber-600' : 'bg-muted/20'
      }`} />

      <div className="flex flex-col h-full relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div className="flex flex-wrap gap-2">
            <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider border shadow-sm ${status.color}`}>
              <span className={`w-2 h-2 rounded-full ${bounty.status === 'active' ? 'animate-pulse' : ''} ${status.dot}`} />
              {bounty.status}
            </span>
            {bounty.subject && (
              <span className="px-3 py-1.5 rounded-xl text-[10px] font-bold bg-surface/50 text-muted uppercase tracking-wider border border-border/50 backdrop-blur-sm">
                {bounty.subject}
              </span>
            )}
          </div>
          
          {bounty.status === 'claimed' ? (
            <div className="p-2 rounded-xl bg-green/10 text-green shadow-inner">
              <CheckCircle2 size={18} />
            </div>
          ) : bounty.status === 'completed' ? (
            <div className="p-2 rounded-xl bg-amber-100 text-amber-600 animate-bounce">
              <Sparkles size={18} />
            </div>
          ) : null}
        </div>

        <div className="flex-1">
          <h3 className="text-xl font-bold text-near-black mb-2 group-hover:text-green transition-colors font-heading tracking-tight">
            {bounty.title}
          </h3>
          <p className="text-sm text-muted/80 leading-relaxed line-clamp-2 mb-6">
            {bounty.description || 'Complete this challenge to earn a special reward from your parents!'}
          </p>
        </div>

        <div className="space-y-4 mt-auto">
          <div className="grid grid-cols-1 gap-3">
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-pale/30 border border-green/5">
              <div className="p-2 rounded-xl bg-white text-green shadow-sm group-hover:scale-110 transition-transform">
                {getRequirementIcon()}
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-muted uppercase tracking-tighter">Requirement</span>
                <span className="text-sm font-bold text-near-black">{getRequirementText()}</span>
              </div>
            </div>
            
            {bounty.reward_text && (
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-amber-50/40 border border-amber-200/20">
                <div className={`p-2 rounded-xl bg-white text-amber-600 shadow-sm ${bounty.status === 'completed' ? 'animate-float' : ''}`}>
                  <Trophy className="w-4 h-4" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-amber-600/60 uppercase tracking-tighter">Reward</span>
                  <span className="text-sm font-bold text-near-black">{bounty.reward_text}</span>
                </div>
              </div>
            )}
          </div>

          {!isParent && bounty.status === 'completed' && onClaim && (
            <button
              onClick={() => onClaim(bounty.id)}
              className="w-full mt-2 px-6 py-3.5 bg-green hover:bg-green-dark text-white rounded-2xl font-bold shadow-xl shadow-green/20 hover:shadow-green/30 hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-2 group/btn"
            >
              <span>Claim Your Reward</span>
              <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
          )}

          {bounty.status === 'active' && (
            <div className="pt-2 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[10px] text-muted/60 uppercase tracking-widest font-bold">
                <Clock className="w-3.5 h-3.5" />
                <span>Expires soon</span>
              </div>
              <span className="text-[10px] font-bold text-muted/40 uppercase tracking-widest">
                #{bounty.id.slice(0, 5)}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BountyCard;
