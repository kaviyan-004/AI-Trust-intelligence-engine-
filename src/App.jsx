import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import AnalyzeWorkspace from './components/AnalyzeWorkspace';
import ArchitecturePage from './components/ArchitecturePage';
import AboutPage from './components/AboutPage';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeSubTab, setActiveSubTab] = useState('url');
  const [presetInput, setPresetInput] = useState(null);

  // Trigger quick demo from Navbar or Dashboard
  const handleRunQuickDemo = (demoType) => {
    setActiveTab('analyze');
    if (demoType === 'safe') {
      setActiveSubTab('url');
      setPresetInput({ type: 'url', value: 'https://www.microsoft.com' });
    } else if (demoType === 'phishing') {
      setActiveSubTab('url');
      setPresetInput({ type: 'url', value: 'http://secure-login-example.xyz/verify' });
    }
  };

  const handleNavigateToAnalyze = (subTab = 'url', val = null) => {
    setActiveTab('analyze');
    setActiveSubTab(subTab);
    if (val) {
      setPresetInput({ type: subTab, value: val });
    }
  };

  return (
    <div className="flex min-h-screen bg-[#f8fafc] text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      {/* Navigation Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        activeSubTab={activeSubTab}
        setActiveSubTab={setActiveSubTab}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          activeTab={activeTab}
          onRunQuickDemo={handleRunQuickDemo}
        />

        <main className="flex-1 overflow-y-auto">
          {activeTab === 'dashboard' && (
            <Dashboard
              onNavigateToAnalyze={handleNavigateToAnalyze}
            />
          )}

          {activeTab === 'analyze' && (
            <AnalyzeWorkspace
              activeSubTab={activeSubTab}
              setActiveSubTab={setActiveSubTab}
              presetInput={presetInput}
            />
          )}

          {activeTab === 'architecture' && <ArchitecturePage />}

          {activeTab === 'about' && <AboutPage />}
        </main>
      </div>
    </div>
  );
}
