
import React from 'react';

export const CogIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12a7.5 7.5 0 0 0 15 0m-15 0a7.5 7.5 0 1 1 15 0m-15 0H3m18 0h-1.5m-15 0a7.5 7.5 0 1 1 15 0m-15 0h-1.5m15 0h1.5m-16.5 4.5l-1.42-1.42m1.42 1.42a6 6 0 0 1-1.42 1.42m19.4-12.8a6 6 0 0 0-1.42-1.42m-1.42 1.42L19.5 7.5m-15 4.5a7.5 7.5 0 0 0 15 0" />
  </svg>
);
