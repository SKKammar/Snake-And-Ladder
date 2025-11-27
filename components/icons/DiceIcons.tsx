
import React from 'react';

const SVGWrapper: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className }) => (
  <svg className={className} viewBox="0 0 40 40" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <rect x="2" y="2" width="36" height="36" rx="6" fill="transparent" stroke="currentColor" strokeWidth="2"/>
    {children}
  </svg>
);

export const Dice1: React.FC<{className?: string}> = ({className}) => (
  <SVGWrapper className={className}>
    <circle cx="20" cy="20" r="4" />
  </SVGWrapper>
);

export const Dice2: React.FC<{className?: string}> = ({className}) => (
  <SVGWrapper className={className}>
    <circle cx="12" cy="12" r="4" />
    <circle cx="28" cy="28" r="4" />
  </SVGWrapper>
);

export const Dice3: React.FC<{className?: string}> = ({className}) => (
  <SVGWrapper className={className}>
    <circle cx="12" cy="12" r="4" />
    <circle cx="20" cy="20" r="4" />
    <circle cx="28" cy="28" r="4" />
  </SVGWrapper>
);

export const Dice4: React.FC<{className?: string}> = ({className}) => (
  <SVGWrapper className={className}>
    <circle cx="12" cy="12" r="4" />
    <circle cx="28" cy="12" r="4" />
    <circle cx="12" cy="28" r="4" />
    <circle cx="28" cy="28" r="4" />
  </SVGWrapper>
);

export const Dice5: React.FC<{className?: string}> = ({className}) => (
  <SVGWrapper className={className}>
    <circle cx="12" cy="12" r="4" />
    <circle cx="28" cy="12" r="4" />
    <circle cx="20" cy="20" r="4" />
    <circle cx="12" cy="28" r="4" />
    <circle cx="28" cy="28" r="4" />
  </SVGWrapper>
);

export const Dice6: React.FC<{className?: string}> = ({className}) => (
  <SVGWrapper className={className}>
    <circle cx="12" cy="12" r="4" />
    <circle cx="28" cy="12" r="4" />
    <circle cx="12" cy="20" r="4" />
    <circle cx="28" cy="20" r="4" />
    <circle cx="12" cy="28" r="4" />
    <circle cx="28" cy="28" r="4" />
  </SVGWrapper>
);
