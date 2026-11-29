import React from 'react';

export default function ScoreGauge({
  score = 0,
  delta = 0,
  label,
  sublabel,
  color = '#3ecfbe'
}) {
  const clamped = Math.min(100, Math.max(0, Math.round(Number(score) || 0)));
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex flex-col items-center rounded-xl border border-[#2A2B2A] bg-[#1C1D1C] p-4 text-center">
      <div className="relative h-28 w-28">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="#2A2B2A"
            strokeWidth="9"
          />
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-cta text-2xl font-bold tracking-tight text-neutral-100 tabular-nums">
            {clamped}
          </span>
          <span className="text-[11px] font-medium text-neutral-500">/ 100</span>
        </div>
        {delta > 0 && (
          <span className="absolute -right-1 -top-1 rounded-full bg-[#3ecfbe] px-2 py-0.5 text-xs font-semibold text-[#141514]">
            +{delta}
          </span>
        )}
      </div>
      {label && <p className="font-cta mt-2.5 text-sm font-semibold text-neutral-100">{label}</p>}
      {sublabel && <p className="mt-0.5 text-xs text-neutral-400">{sublabel}</p>}
    </div>
  );
}
