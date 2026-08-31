import React from 'react';

interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'onChange'> {
  label?: string;
  value?: string;
  onChange?: (v: string) => void;
  options: { value: string; label: string }[];
  className?: string;
}

export const Select = ({ label, value, onChange, options, className = "", ...props }: SelectProps) => (
  <div className={`text-left ${className}`}>
    {label && <label className="block text-sm font-medium text-[#1C3530] mb-1.5">{label}</label>}
    <select value={value} onChange={e => onChange?.(e.target.value)}
      className="w-full rounded-xl border border-[rgba(47,111,94,0.15)] bg-[#F4F7F5] px-3 py-2.5 text-sm text-[#1C3530] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/30 focus:border-[#2F6F5E] transition-all appearance-none"
      {...props}>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  </div>
);
