import React from 'react';

interface BtnProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "gold";
  size?: "sm" | "md" | "lg";
  className?: string;
  disabled?: boolean;
  icon?: React.ComponentType<{ size?: number; className?: string }>;
  type?: "button" | "submit" | "reset";
}

export const Btn = ({
  children, onClick, variant = "primary", size = "md", className = "", disabled = false,
  icon: Icon, type = "button", ...props
}: BtnProps) => {
  const base = "inline-flex items-center gap-2 font-medium rounded-xl transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap";
  const sizes = { sm: "px-3 py-1.5 text-xs", md: "px-4 py-2 text-sm", lg: "px-6 py-3 text-sm" };
  const variants = {
    primary: "bg-[#2F6F5E] text-white hover:bg-[#245a4a] shadow-sm hover:shadow",
    secondary: "bg-[#E7F3EF] text-[#2F6F5E] hover:bg-[#d4ebe4]",
    outline: "border border-[#2F6F5E] text-[#2F6F5E] hover:bg-[#E7F3EF] bg-transparent",
    ghost: "text-[#6B8C82] hover:text-[#2F6F5E] hover:bg-[#E7F3EF] bg-transparent",
    danger: "bg-red-50 text-red-600 hover:bg-red-100 border border-red-100",
    gold: "bg-[#D4A373] text-white hover:bg-[#c49162] shadow-sm",
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled}
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...props}>
      {Icon && <Icon size={size === "sm" ? 13 : size === "lg" ? 18 : 15} />}
      {children}
    </button>
  );
};

export const Button = Btn;
