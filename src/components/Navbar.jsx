import React from 'react';
import { Shield, Sparkles, Activity } from 'lucide-react';

export default function Navbar({ activeTab, onRunQuickDemo }) {
  const getTabTitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return { 
          title: 'Cybersecurity Intelligence Dashboard', 
          subtitle: 'Real-time overview of digital trust assessments and multi-modal risk analytics.' 
        };
      case 'analyze':
        return { 
          title: 'Digital Trust Analysis Workspace', 
          subtitle: 'Analyze digital content using multi-modal trust indicators before you trust it.' 
        };
      case 'architecture':
        return { 
          title: 'AITIE System Architecture', 
          subtitle: 'Proposed 6-stage explainable artificial intelligence framework design.' 
        };
      case 'about':
        return { 
          title: 'Research Paper Documentation', 
          subtitle: 'Abstract, methodology, and proposed explainability specifications.' 
        };
      default:
        return { title: 'AITIE Platform', subtitle: 'AI Trust Intelligence Engine' };
    }
  };

  const info = getTabTitle();

  return (
    <header className="h-16 border-b border-slate-200 bg-white px-6 flex items-center justify-between sticky top-0 z-20 shadow-2xs">
      <div>
        <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
          {info.title}
        </h2>
        <p className="text-xs text-slate-500 font-normal hidden md:block">
          {info.subtitle}
        </p>
      </div>

      <div className="flex items-center gap-3">
        {/* Quick Demo Presets Trigger */}
        <div className="hidden lg:flex items-center gap-2">
          <button
            onClick={() => onRunQuickDemo('safe')}
            className="px-3 py-1.5 rounded-lg bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-300 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer"
            title="Run Safe URL Demo (Microsoft.com)"
          >
            <Shield className="w-3.5 h-3.5 text-emerald-600" />
            <span>Safe Demo</span>
          </button>

          <button
            onClick={() => onRunQuickDemo('phishing')}
            className="px-3 py-1.5 rounded-lg bg-white hover:bg-rose-50 text-rose-700 border border-rose-300 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer"
            title="Run Phishing URL Risk Demo"
          >
            <Sparkles className="w-3.5 h-3.5 text-rose-600" />
            <span>Phishing Demo</span>
          </button>
        </div>

        {/* Engine Status Badge */}
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs text-slate-700 font-medium">
          <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
          <span className="font-mono text-[11px] text-slate-700 font-semibold">Prototype Engine Ready</span>
        </div>
      </div>
    </header>
  );
}
