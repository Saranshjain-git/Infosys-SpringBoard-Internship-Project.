import React from 'react';

interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label?: string;
  placeholder?: string;
  type?: string;
  value?: string;
  onChange?: (v: string) => void;
  icon?: React.ComponentType<{ size?: number; className?: string }>;
  className?: string;
}

export const Input = ({ label, placeholder, type = "text", value, onChange, icon: Icon, className = "", ...props }: InputProps) => (
  <div className={`text-left ${className}`}>
    {label && <label className="block text-sm font-medium text-[#1C3530] mb-1.5">{label}</label>}
    <div className="relative">
      {Icon && <Icon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6B8C82]" />}
      <input type={type} value={value} onChange={e => onChange?.(e.target.value)} placeholder={placeholder}
        className={`w-full rounded-xl border border-[rgba(47,111,94,0.15)] bg-[#F4F7F5] px-3 py-2.5 text-sm text-[#1C3530] placeholder:text-[#A0B4AE] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/30 focus:border-[#2F6F5E] transition-all ${Icon ? "pl-9" : ""}`}
        {...props} />
    </div>
  </div>
);
