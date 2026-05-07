import React from 'react';

export function Logo({ 
  className = "h-8 w-auto", 
  variant = "full",
  textColor = "text-green"
}: { 
  className?: string; 
  variant?: "full" | "icon";
  textColor?: string;
}) {
  if (variant === "icon") {
    return (
      <svg 
        viewBox="0 0 40 40" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg" 
        className={className}
      >
        <rect width="40" height="40" rx="12" fill="var(--green)" />
        <path 
          d="M20 10L10 16L20 22L30 16L20 10Z" 
          stroke="white" 
          strokeWidth="2.5" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
        />
        <path 
          d="M10 20V26C10 26 13 29 20 29C27 29 30 26 30 26V20" 
          stroke="white" 
          strokeWidth="2.5" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
        />
        <path 
          d="M20 22V32" 
          stroke="white" 
          strokeWidth="2.5" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
        />
        <circle cx="32" cy="12" r="3" fill="var(--sage)" />
      </svg>
    );
  }

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div className="w-10 h-10 flex-shrink-0">
        <svg 
          viewBox="0 0 40 40" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg" 
          className="w-full h-full"
        >
          <rect width="40" height="40" rx="10" fill="var(--green)" />
          <path 
            d="M20 12L12 17L20 22L28 17L20 12Z" 
            stroke="white" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
          />
          <path 
            d="M12 21V25C12 25 14 27 20 27C26 27 28 25 28 25V21" 
            stroke="white" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
          />
          <circle cx="30" cy="12" r="2.5" fill="var(--sage)" />
        </svg>
      </div>
      <span className={`font-heading font-bold text-2xl tracking-tight leading-none ${textColor}`}>
        Learnly
      </span>
    </div>
  );
}
