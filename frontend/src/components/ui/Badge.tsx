import React from 'react';

export const Badge = ({ children, variant = "default" }: {
  children: React.ReactNode;
  variant?: "default" | "success" | "warning" | "danger" | "info" | "gold" | "purple";
}) => {
  const variants = {
    default: "bg-gray-100 text-gray-600",
    success: "bg-[#E7F3EF] text-[#2F6F5E]",
    warning: "bg-amber-50 text-amber-700",
    danger: "bg-red-50 text-red-600",
    info: "bg-blue-50 text-blue-600",
    gold: "bg-[#FDF3E7] text-[#C4863A]",
    purple: "bg-purple-50 text-purple-600",
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-medium ${variants[variant]}`}>
      {children}
    </span>
  );
};

export const statusBadge = (status: string) => {
  const map: Record<string, "success" | "warning" | "danger" | "info" | "default"> = {
    Active: "success", Open: "success", Published: "success",
    Pending: "warning", Draft: "warning", Review: "warning",
    Archived: "default", Closed: "default", Inactive: "default",
    Rejected: "danger", Suspended: "danger",
  };
  return <Badge variant={map[status] || "default"}>{status}</Badge>;
};
