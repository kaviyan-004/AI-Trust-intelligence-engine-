import React from 'react';
import { 
  ShieldCheck, 
  LayoutDashboard, 
  Search, 
  Globe, 
  FileText, 
  QrCode, 
  Image as ImageIcon, 
  GitFork, 
  BookOpen, 
  Shield 
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, activeSubTab, setActiveSubTab }) {
  const handleNavClick = (tab, subTab = null) => {
    setActiveTab(tab);
    if (subTab) {
      setActiveSubTab(subTab);
    }
  };

  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col h-screen sticky top-0 z-30 select-none shadow-sm">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-200 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm shadow-blue-500/30">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-extrabold text-lg tracking-tight text-slate-900 flex items-center gap-1.5">
            AITIE
          </h1>
          <p className="text-[10px] text-blue-600 font-semibold font-mono tracking-wider uppercase">
            AI Trust Intelligence Engine
          </p>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
        <div className="px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
          CORE PLATFORM
        </div>

        {/* Dashboard */}
        <button
          onClick={() => handleNavClick('dashboard')}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'dashboard'
              ? 'bg-blue-50 text-blue-600 font-semibold border-l-4 border-blue-600 shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
          }`}
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>Dashboard</span>
        </button>

        {/* Analyze Hub */}
        <div className="space-y-1">
          <button
            onClick={() => handleNavClick('analyze')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'analyze'
                ? 'bg-blue-50 text-blue-600 font-semibold border-l-4 border-blue-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
            }`}
          >
            <div className="flex items-center gap-3">
              <Search className="w-4 h-4" />
              <span>Analyze Content</span>
            </div>
            <span className="text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded font-mono font-medium">
              Live
            </span>
          </button>

          {/* Sub-menu items when in analyze */}
          <div className="pl-6 space-y-1 pt-1">
            <button
              onClick={() => handleNavClick('analyze', 'url')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium transition-all ${
                activeTab === 'analyze' && activeSubTab === 'url'
                  ? 'text-blue-600 bg-blue-50 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/60'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Website URL</span>
            </button>

            <button
              onClick={() => handleNavClick('analyze', 'text')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium transition-all ${
                activeTab === 'analyze' && activeSubTab === 'text'
                  ? 'text-blue-600 bg-blue-50 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/60'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Text / News / Email</span>
            </button>

            <button
              onClick={() => handleNavClick('analyze', 'qr')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium transition-all ${
                activeTab === 'analyze' && activeSubTab === 'qr'
                  ? 'text-blue-600 bg-blue-50 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/60'
              }`}
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>QR Code</span>
            </button>

            <button
              onClick={() => handleNavClick('analyze', 'image')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs font-medium transition-all ${
                activeTab === 'analyze' && activeSubTab === 'image'
                  ? 'text-blue-600 bg-blue-50 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/60'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Digital Image</span>
              </div>
              <span className="text-[9px] bg-slate-100 text-slate-500 px-1 py-0.2 rounded border border-slate-200">
                Future
              </span>
            </button>
          </div>
        </div>

        <div className="pt-4 px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
          RESEARCH & SYSTEM
        </div>

        {/* Architecture */}
        <button
          onClick={() => handleNavClick('architecture')}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'architecture'
              ? 'bg-blue-50 text-blue-600 font-semibold border-l-4 border-blue-600 shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
          }`}
        >
          <GitFork className="w-4 h-4" />
          <span>System Architecture</span>
        </button>

        {/* About / Research Paper */}
        <button
          onClick={() => handleNavClick('about')}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'about'
              ? 'bg-blue-50 text-blue-600 font-semibold border-l-4 border-blue-600 shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Research Paper</span>
        </button>
      </nav>

      {/* Bottom Footer Badge */}
      <div className="p-4 border-t border-slate-200 bg-slate-50/80">
        <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-2xs flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-blue-600 text-xs font-bold">
            <Shield className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span>Research Prototype</span>
          </div>
          <p className="text-[11px] text-slate-500 leading-tight italic">
            "Verify Before You Trust."
          </p>
          <div className="mt-1.5 pt-1.5 border-t border-slate-100 text-[10px] text-slate-400 flex justify-between font-mono">
            <span>Framework v1.0</span>
            <span className="text-blue-600 font-semibold">XAI Enabled</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
