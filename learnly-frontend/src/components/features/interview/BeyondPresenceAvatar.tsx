import React from 'react';

interface BeyondPresenceAvatarProps {
  avatarId?: string;
  url?: string;
  className?: string;
}

export function BeyondPresenceAvatar({ 
  avatarId = import.meta.env.VITE_BEYOND_PRESENCE_AVATAR_ID,
  url = import.meta.env.VITE_BEYOND_PRESENCE_URL || 'https://bey.chat/8b297c4c-ac89-47a4-97c4-7b92aa4c6300',
  className = "w-full h-full"
}: BeyondPresenceAvatarProps) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <iframe 
        src={url}
        className="absolute inset-0 w-full h-full border-none"
        title="Lumi AI Interviewer"
        allow="camera; microphone; fullscreen"
        allowFullScreen
      />
    </div>
  );
}
