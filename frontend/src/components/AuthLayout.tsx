import React from 'react';
import { LogoBrand } from './ui/Logo';
import { Page } from '../context/AuthContext';

interface AuthLayoutProps {
  children: React.ReactNode;
  navigate: (p: Page) => void;
}

export const AuthLayout = ({ children, navigate }: AuthLayoutProps) => (
  <div className="min-h-screen bg-gradient-to-br from-[#E7F3EF] to-[#FAFAF7] flex flex-col items-center justify-center p-4 font-sans">
    <div className="w-full max-w-md mx-auto">
      <div className="text-center mb-8 flex justify-center">
        <button onClick={() => navigate("landing")} className="inline-flex items-center justify-center bg-transparent border-0 cursor-pointer">
          <LogoBrand size="lg" />
        </button>
      </div>
      {children}
      <p className="text-center text-xs text-[#A0B4AE] mt-6">
        Secured by Government of India Security Standards • MeitY Compliant
      </p>
    </div>
  </div>
);
