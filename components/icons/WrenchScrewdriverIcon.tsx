import React from 'react';

export const WrenchScrewdriverIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17 17.25 21A2.652 2.652 0 0 0 21 17.25l-5.877-5.877M11.42 15.17l2.495-2.495a1.125 1.125 0 0 1 1.591 0l3.992 3.992a1.125 1.125 0 0 1 0 1.591l-2.495 2.495m-5.877-5.877-2.87-2.87a1.125 1.125 0 0 1 0-1.591l3.994-3.994a1.125 1.125 0 0 1 1.591 0l2.87 2.87M3 18.75V15a2.25 2.25 0 0 1 2.25-2.25h1.5A2.25 2.25 0 0 1 9 15v3.75M3 18.75h6" />
  </svg>
);
