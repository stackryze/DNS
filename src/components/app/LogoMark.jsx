import React from 'react';
import { cn } from '../../lib/utils';

/** Stackryze DNS mark drawn with `currentColor` so it adapts to the theme. */
export default function LogoMark({ className, ...rest }) {
  return (
    <svg
      viewBox="0 0 64 64"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Stackryze DNS"
      className={cn('size-6', className)}
      {...rest}
    >
      <g stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
        <line x1="20" y1="14.5" x2="44" y2="14.5" opacity="0.72" />
        <line x1="20" y1="32" x2="44" y2="32" />
        <line x1="20" y1="49.5" x2="44" y2="49.5" opacity="0.72" />
      </g>
      <g fill="currentColor">
        <rect x="4" y="10" width="16" height="9" rx="2.5" opacity="0.72" />
        <rect x="44" y="10" width="16" height="9" rx="2.5" opacity="0.72" />
        <rect x="4" y="27.5" width="16" height="9" rx="2.5" />
        <rect x="44" y="27.5" width="16" height="9" rx="2.5" />
        <rect x="4" y="45" width="16" height="9" rx="2.5" opacity="0.72" />
        <rect x="44" y="45" width="16" height="9" rx="2.5" opacity="0.72" />
      </g>
    </svg>
  );
}
