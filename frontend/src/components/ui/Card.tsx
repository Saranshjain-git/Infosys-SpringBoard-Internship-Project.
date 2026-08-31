import React from 'react';

export const Card = ({ children, className = "", onClick }: { children: React.ReactNode; className?: string; onClick?: (e: React.MouseEvent<HTMLDivElement>) => void }) => (
  <div onClick={onClick} className={`w-full bg-white rounded-2xl border border-[rgba(47,111,94,0.1)] shadow-[0_2px_12px_rgba(47,111,94,0.06)] ${className}`}>
    {children}
  </div>
);

export const SectionTitle = ({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) => (
  <div className="flex items-center justify-between mb-5">
    <div className="text-left">
      <h2 className="text-lg font-semibold text-[#1C3530]">{title}</h2>
      {subtitle && <p className="text-sm text-[#6B8C82] mt-0.5">{subtitle}</p>}
    </div>
    {action}
  </div>
);
