import React from 'react';
import { PublicNavbar } from './PublicNavbar';
import { LogoBrand } from './ui/Logo';
import { useAuth, Page } from '../context/AuthContext';

const NAV_LINKS: { label: string; page: Page }[] = [
  { label: "Policies", page: "public-policies" },
  { label: "Schemes", page: "public-schemes" },
  { label: "Eligibility", page: "public-eligibility" },
  { label: "About", page: "public-about" },
];

interface PublicLayoutProps {
  children: React.ReactNode;
}

export const PublicLayout = ({ children }: PublicLayoutProps) => {
  const { navigate, page } = useAuth();
  
  return (
    <div className="min-h-screen bg-[#FAFAF7] font-sans flex flex-col">
      <PublicNavbar />
      <div className="pt-16 flex-1">{children}</div>
      <footer className="bg-[#1C3530] text-white py-10 mt-16 text-left">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <LogoBrand dark />
            <div className="flex gap-6 text-sm text-white/60">
              {NAV_LINKS.map(({ label, page: p }) => (
                <button key={label} onClick={() => navigate(p)} className="hover:text-white transition-colors bg-transparent border-0 cursor-pointer">{label}</button>
              ))}
            </div>
            <p className="text-xs text-white/40">© 2024 PolicyGPT AI. Government Intelligence Platform.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

