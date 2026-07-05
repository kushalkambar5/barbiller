import React from "react";

interface LogoProps {
  className?: string;
  iconOnly?: boolean;
  colorClass?: string; // Option to override the default gradient fill
}

export default function Logo({ className = "h-8", iconOnly = false, colorClass }: LogoProps) {
  return (
    <div className={`flex items-center select-none ${className}`}>
      <svg
        className="w-auto h-full shrink-0"
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22C55E" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
        </defs>
        
        {/* Barcode lines replacing the B's vertical stem */}
        <rect x="12" y="16" width="3.5" height="68" rx="1.75" fill={colorClass || "url(#logoGrad)"} />
        <rect x="19" y="16" width="2" height="68" rx="1" fill={colorClass || "url(#logoGrad)"} />
        <rect x="24" y="16" width="5.5" height="68" rx="2" fill={colorClass || "url(#logoGrad)"} />
        <rect x="33" y="16" width="2" height="68" rx="1" fill={colorClass || "url(#logoGrad)"} />
        <rect x="38" y="16" width="4" height="68" rx="2" fill={colorClass || "url(#logoGrad)"} />
        
        {/* Top Loop of B */}
        <path
          d="M42 16 H61 C72.5 16 80 23.5 80 32.5 C80 41 73 48 61 48 H42 Z"
          fill={colorClass || "url(#logoGrad)"}
          fillRule="evenodd"
          clipRule="evenodd"
        />
        {/* Bottom Loop of B */}
        <path
          d="M42 48 H63 C74.5 48 82 56 82 66 C82 75.5 74 84 63 84 H42 Z"
          fill={colorClass || "url(#logoGrad)"}
          fillRule="evenodd"
          clipRule="evenodd"
        />
      </svg>
      
      {!iconOnly && (
        <span className="font-heading font-extrabold tracking-tight text-slate-900 text-lg flex items-center ml-2.5">
          <span className="text-brand-green-light">Bar</span>
          <span className="text-brand-navy ml-0.5">Biller</span>
        </span>
      )}
    </div>
  );
}
