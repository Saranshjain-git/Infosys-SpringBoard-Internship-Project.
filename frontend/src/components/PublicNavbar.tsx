import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Btn } from './ui/Button';
import { LogoBrand } from './ui/Logo';
import { useAuth, Page } from '../context/AuthContext';

const NAV_LINKS: { label: string; page: Page }[] = [
  { label: "Policies", page: "public-policies" },
  { label: "Schemes", page: "public-schemes" },
  { label: "Eligibility", page: "public-eligibility" },
  { label: "About", page: "public-about" },
];

export const PublicNavbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { navigate, page: currentPage } = useAuth();
  
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-[rgba(47,111,94,0.1)] shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        <button onClick={() => navigate("landing")} className="focus:outline-none bg-transparent border-0 cursor-pointer">
          <LogoBrand />
        </button>
        <div className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map(({ label, page }) => {
            const isActive = currentPage === page;
            return (
              <button key={label} onClick={() => navigate(page)}
                className={`text-sm font-medium transition-colors relative pb-0.5 bg-transparent border-0 cursor-pointer ${isActive ? "text-[#2F6F5E]" : "text-[#6B8C82] hover:text-[#2F6F5E]"}`}>
                {label}
                {isActive && <span className="absolute -bottom-[17px] left-0 right-0 h-0.5 bg-[#2F6F5E] rounded-full" />}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-3">
          <Btn variant="ghost" size="sm" onClick={() => navigate("login")}>Sign In</Btn>
          <Btn variant="primary" size="sm" onClick={() => navigate("register")}>Get Started</Btn>
          <button className="md:hidden p-2 rounded-lg hover:bg-[#E7F3EF] bg-transparent border-0 cursor-pointer" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={20} className="text-[#2F6F5E]" /> : <Menu size={20} className="text-[#2F6F5E]" />}
          </button>
        </div>
      </div>
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-[rgba(47,111,94,0.1)] px-4 py-3 flex flex-col gap-2">
          {NAV_LINKS.map(({ label, page }) => (
            <button key={label} onClick={() => { navigate(page); setMenuOpen(false); }}
              className={`text-sm py-2 text-left font-medium bg-transparent border-0 cursor-pointer ${currentPage === page ? "text-[#2F6F5E]" : "text-[#1C3530]"}`}>
              {label}
            </button>
          ))}
          <div className="flex gap-2 pt-2 border-t border-[rgba(47,111,94,0.1)]">
            <Btn variant="outline" size="sm" className="flex-1 justify-center" onClick={() => navigate("login")}>Sign In</Btn>
            <Btn variant="primary" size="sm" className="flex-1 justify-center" onClick={() => navigate("register")}>Get Started</Btn>
          </div>
        </div>
      )}
    </nav>
  );
};

