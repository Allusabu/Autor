import React, { useState } from 'react';
import { PhoneSimulator, PhoneSettings } from './components/PhoneSimulator';
import { CodeExplorer } from './components/CodeExplorer';
import { BuildInstructions } from './components/BuildInstructions';
import { androidProjectFiles } from './data/androidProjectFiles';
import { 
  Smartphone, Code2, BookOpen, Download, Keyboard, Sparkles, Github, Shield
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'simulator' | 'code' | 'guide'>('simulator');

  const [settings, setSettings] = useState<PhoneSettings>({
    text: `Hello! This is automated typing test via AutoTyper Input Method Editor (IME).
It simulates human keyboard entry character-by-character directly through InputConnection.commitText() with zero accessibility services required!`,
    speedMs: 120,
    randomPauses: true,
    typoSimulation: true,
  });

  const handleUpdateSettings = (newSettings: Partial<PhoneSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors">
      
      {/* Top Application Header Bar */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-50 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Logo and Brand */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md">
                <Keyboard className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-lg font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                  AutoTyper Keyboard
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                    Kotlin IME
                  </span>
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
                  Android Studio InputMethodService Project &amp; Simulator
                </p>
              </div>
            </div>

            {/* Navigation Tabs */}
            <nav className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl border border-slate-200/80 dark:border-slate-700/60">
              <button
                onClick={() => setActiveTab('simulator')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'simulator'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Smartphone className="w-4 h-4" />
                <span>Live Simulator</span>
              </button>

              <button
                onClick={() => setActiveTab('code')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'code'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Code2 className="w-4 h-4" />
                <span>Project Code</span>
              </button>

              <button
                onClick={() => setActiveTab('guide')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'guide'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span className="hidden sm:inline">Build Guide</span>
              </button>
            </nav>

          </div>
        </div>
      </header>

      {/* Main App Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'simulator' && (
          <PhoneSimulator settings={settings} onUpdateSettings={handleUpdateSettings} />
        )}

        {activeTab === 'code' && (
          <CodeExplorer files={androidProjectFiles} />
        )}

        {activeTab === 'guide' && (
          <BuildInstructions onSwitchTab={(tab) => setActiveTab(tab)} />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="flex items-center gap-1">
            <Shield className="w-3.5 h-3.5 text-blue-500" />
            Built with Android <code className="text-blue-600 font-mono">InputMethodService</code> &amp; Kotlin
          </p>
          <p>
            AutoTyper Keyboard • 100% Policy Compliant • Zero Accessibility Overhead
          </p>
        </div>
      </footer>

    </div>
  );
}
