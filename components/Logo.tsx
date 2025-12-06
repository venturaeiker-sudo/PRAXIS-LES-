import React from 'react';

export const PraxisLogo: React.FC<{ className?: string }> = ({ className = "w-10 h-10" }) => (
  <svg 
    viewBox="-10 -10 120 120" 
    className={className} 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
    style={{ overflow: 'visible' }}
  >
    <defs>
      <radialGradient id="sphereGrad" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(35 35) rotate(0) scale(80)">
        <stop stopColor="#f8fafc" />
        <stop offset="0.4" stopColor="#94a3b8" />
        <stop offset="1" stopColor="#1e293b" />
      </radialGradient>
      
      {/* Enhanced Glow Filter that fits within the new ViewBox */}
      <filter id="cyanGlow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="2" result="blur" />
        <feComposite in="SourceGraphic" in2="blur" operator="over" />
      </filter>
      
      <linearGradient id="crackGrad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
        <stop stopColor="#22d3ee" />
        <stop offset="1" stopColor="#0891b2" />
      </linearGradient>
    </defs>
    
    {/* Base Sphere Shape - Centered at 50,50 with Radius 48 */}
    <circle cx="50" cy="50" r="48" fill="url(#sphereGrad)" stroke="#334155" strokeWidth="1.5" />
    
    {/* Tech/Hexagonal Cracks with Cyan Glow */}
    <g stroke="url(#crackGrad)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" filter="url(#cyanGlow)">
      {/* Central Hexagon Fragment - Defined clearly */}
      <path d="M50 20 L75 35 V65 L50 80 L25 65 V35 Z" fill="none" />
      
      {/* Radiating Cracks - Connecting to outer edges */}
      <path d="M50 20 L50 4" />
      <path d="M75 35 L94 24" />
      <path d="M75 65 L94 76" />
      <path d="M50 80 L50 96" />
      <path d="M25 65 L6 76" />
      <path d="M25 35 L6 24" />

      {/* Internal Geometry - Inner detail lines */}
      <path d="M50 50 L50 20" opacity="0.8" strokeWidth="1.5" />
      <path d="M50 50 L75 65" opacity="0.8" strokeWidth="1.5" />
      <path d="M50 50 L25 65" opacity="0.8" strokeWidth="1.5" />
      
      {/* Sub-cracks for texture and complexity */}
      <path d="M35 29 L50 38" opacity="0.5" strokeWidth="1" />
      <path d="M65 29 L50 38" opacity="0.5" strokeWidth="1" />
      <path d="M50 80 L62 72" opacity="0.5" strokeWidth="1" />
    </g>
    
    {/* Specular Highlight for Metallic Effect */}
    <ellipse cx="30" cy="25" rx="15" ry="8" fill="white" opacity="0.3" transform="rotate(-45 30 25)" />
    
    {/* Bottom Rim Light reflection */}
    <path d="M 20 80 Q 50 95 80 80" stroke="#06b6d4" strokeWidth="1" opacity="0.3" fill="none" />
  </svg>
);