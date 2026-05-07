import React from 'react';
import BountyCard from './BountyCard';
import type { Bounty } from '../../../api/bounties.api';
import { Trophy } from 'lucide-react';

interface BountyListProps {
  bounties: Bounty[];
  onClaim?: (id: string) => void;
  isParent?: boolean;
  isLoading?: boolean;
}

const BountyList: React.FC<BountyListProps> = ({ bounties, onClaim, isParent, isLoading }) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="h-44 bg-white border border-border rounded-2xl animate-pulse shadow-sm" />
        ))}
      </div>
    );
  }

  if (bounties.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4 rounded-[32px] border-2 border-dashed border-border bg-white/30 backdrop-blur-sm">
        <div className="w-16 h-16 rounded-2xl bg-pale flex items-center justify-center text-green/20 mb-6">
          <Trophy size={32} />
        </div>
        <h3 className="text-xl font-bold text-near-black font-heading">No active goals yet</h3>
        <p className="text-muted text-center max-w-sm mt-2 text-sm">
          {isParent 
            ? "Create a bounty to motivate your child with rewards for their academic achievements. It's a great way to encourage consistent learning!"
            : "No goals have been set for you yet. Keep learning and stay tuned for new challenges from your parents!"}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {bounties.map(bounty => (
        <BountyCard 
          key={bounty.id} 
          bounty={bounty} 
          onClaim={onClaim}
          isParent={isParent}
        />
      ))}
    </div>
  );
};

export default BountyList;
