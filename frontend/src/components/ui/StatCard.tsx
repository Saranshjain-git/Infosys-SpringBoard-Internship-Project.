import React from 'react';
import { Card } from './Card';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  trend?: string;
  trendUp?: boolean;
  color?: "green" | "gold" | "blue" | "purple" | "danger";
  sub?: string;
  onClick?: () => void;
}

export const StatCard = ({
  label, value, icon: Icon, trend, trendUp, color = "green", sub, onClick
}: StatCardProps) => {
  const iconBg = { 
    green: "bg-[#E7F3EF] text-[#2F6F5E]", 
    gold: "bg-[#FDF3E7] text-[#C4863A]", 
    blue: "bg-blue-50 text-blue-600", 
    purple: "bg-purple-50 text-purple-600",
    danger: "bg-red-50 text-red-600"
  };
  return (
    <Card className={`p-5 ${onClick ? 'cursor-pointer hover:shadow-sm transition-all' : ''}`} onClick={onClick}>
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0 text-left">
          <p className="text-xs text-[#6B8C82] font-medium uppercase tracking-wide mb-1">{label}</p>
          <p className="text-2xl font-bold text-[#1C3530] mt-1">{value}</p>
          {sub && <p className="text-xs text-[#6B8C82] mt-0.5">{sub}</p>}
          {trend && (
            <div className={`flex items-center gap-1 mt-2 text-xs font-medium ${trendUp ? "text-[#2F6F5E]" : "text-red-500"}`}>
              {trendUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              {trend}
            </div>
          )}
        </div>
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg[color]}`}>
          <Icon size={20} />
        </div>
      </div>
    </Card>
  );
};
