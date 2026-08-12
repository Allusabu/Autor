import React from 'react';
import { 
  Download, Smartphone, Settings as SettingsIcon, CheckCircle2, PlayCircle, 
  Terminal, ShieldCheck, Layers, Cpu, HelpCircle, ArrowRight
} from 'lucide-react';

export const BuildInstructions: React.FC<{ onSwitchTab: (tab: 'simulator' | 'code') => void }> = ({ onSwitchTab }) => {
  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-3xl p-8 shadow-md relative overflow-hidden">
        <div className="relative z-10 space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-semibold backdrop-blur-sm">
            <ShieldCheck className="w-4 h-4 text-emerald-300" /> Standard Android IME InputMethodService
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Step-by-Step Android Studio Build &amp; Setup Guide
          </h2>
          <p className="text-blue-100 text-sm max-w-2xl leading-relaxed">
            Follow these simple steps to compile the <strong className="text-white">AutoTyper Keyboard</strong> APK in Android Studio and enable it on any real Android phone or emulator.
          </p>
        </div>
      </div>

      {/* Step Grid */}
      <div className="space-y-6">

        {/* Step 1 */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex gap-5 items-start">
          <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white font-black text-lg flex items-center justify-center shrink-0 shadow-md">
            1
          </div>
          <div className="space-y-2 flex-1">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Download className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              Download &amp; Extract Android Studio Project
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Click the download button in the <strong className="text-blue-600 dark:text-blue-400">Android Studio Code Explorer</strong> tab to get <code className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-xs font-mono font-bold">AutoTyperKeyboard-AndroidStudio.zip</code>. Extract it to your development workspace folder.
            </p>
            <div className="pt-2">
              <button
                onClick={() => onSwitchTab('code')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
              >
                Go to Project Code Explorer <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Step 2 */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex gap-5 items-start">
          <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white font-black text-lg flex items-center justify-center shrink-0 shadow-md">
            2
          </div>
          <div className="space-y-2 flex-1">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Cpu className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              Open Project in Android Studio
            </h3>
            <ol className="list-decimal pl-5 text-sm text-slate-600 dark:text-slate-300 space-y-1.5 leading-relaxed">
              <li>Launch <strong>Android Studio</strong> (Ladybug, Koala, Jellyfish, or newer).</li>
              <li>Select <strong>File &gt; Open...</strong> and choose the extracted folder.</li>
              <li>Wait for <strong>Gradle Sync</strong> to finish automatically. Ensure internet connectivity during initial Gradle dependency download.</li>
            </ol>
          </div>
        </div>

        {/* Step 3 */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex gap-5 items-start">
          <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white font-black text-lg flex items-center justify-center shrink-0 shadow-md">
            3
          </div>
          <div className="space-y-2 flex-1">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <PlayCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              Build &amp; Run APK on Device or Emulator
            </h3>
            <ul className="list-disc pl-5 text-sm text-slate-600 dark:text-slate-300 space-y-1.5 leading-relaxed">
              <li>Connect your Android phone via USB with <strong>USB Debugging</strong> enabled, or launch an Android Virtual Device (AVD).</li>
              <li>Click the green <strong>Run 'app'</strong> button (Shift + F10) or navigate to <strong>Build &gt; Build APK(s)</strong>.</li>
              <li>The <strong className="text-slate-900 dark:text-white">AutoTyper Keyboard</strong> app will install on your device.</li>
            </ul>
          </div>
        </div>

        {/* Step 4 */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex gap-5 items-start">
          <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white font-black text-lg flex items-center justify-center shrink-0 shadow-md">
            4
          </div>
          <div className="space-y-2 flex-1">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <SettingsIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              Enable AutoTyper Keyboard in System Settings
            </h3>
            <ol className="list-decimal pl-5 text-sm text-slate-600 dark:text-slate-300 space-y-1.5 leading-relaxed">
              <li>Open your device <strong>Settings &gt; System &gt; Languages &amp; Input &gt; On-screen Keyboard</strong> (or search "Keyboard" in Android settings).</li>
              <li>Tap <strong>Manage On-screen Keyboards</strong>.</li>
              <li>Toggle ON <strong>AutoTyper Soft Keyboard</strong>.</li>
            </ol>
          </div>
        </div>

        {/* Step 5 */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex gap-5 items-start">
          <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white font-black text-lg flex items-center justify-center shrink-0 shadow-md">
            5
          </div>
          <div className="space-y-2 flex-1">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              Use AutoTyper Keyboard in Any App
            </h3>
            <ol className="list-decimal pl-5 text-sm text-slate-600 dark:text-slate-300 space-y-1.5 leading-relaxed">
              <li>Open the <strong>AutoTyper Keyboard</strong> main app screen to enter/paste your text, adjust speed (50ms–300ms), and enable random pauses or typo simulation. Tap <strong>Save Configuration</strong>.</li>
              <li>Open any app (Notes, WhatsApp, Browser, Email) and tap on an editable text field.</li>
              <li>Tap the <strong>Keyboard Icon</strong> at the bottom right corner of your screen (IME switcher) and select <strong>AutoTyper Soft Keyboard</strong>.</li>
              <li>Tap the <strong className="text-blue-600 dark:text-blue-400">Start</strong> button on the keyboard bar. Sit back and watch it type your text automatically!</li>
            </ol>
          </div>
        </div>

      </div>

      {/* Troubleshooting / Features Checklist */}
      <div className="bg-slate-50 dark:bg-slate-900/60 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-4">
        <h4 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
          Technical Principles &amp; Safety Guarantees
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-600 dark:text-slate-400">
          <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
            <strong className="text-slate-900 dark:text-slate-200 block mb-1">Standard InputConnection</strong>
            Inserts characters safely using native <code className="text-blue-600 font-mono">commitText()</code> and <code className="text-blue-600 font-mono">deleteSurroundingText()</code> APIs.
          </div>
          <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
            <strong className="text-slate-900 dark:text-slate-200 block mb-1">Zero Accessibility Service</strong>
            Does not use gesture injection, overlays, or AccessibilityService permissions, making it 100% compliant with standard Android IME guidelines.
          </div>
        </div>
      </div>
    </div>
  );
};
