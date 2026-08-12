import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, Pause, Square, Sparkles, RefreshCw, Smartphone, Settings as SettingsIcon,
  CheckCircle2, AlertTriangle, MessageSquare, FileText, Search, Zap, HelpCircle, Copy, Check
} from 'lucide-react';

export interface PhoneSettings {
  text: string;
  speedMs: number;
  randomPauses: boolean;
  typoSimulation: boolean;
}

const DEFAULT_TEXT = `Hello! This is automated typing test via AutoTyper Input Method Editor (IME).
It simulates human keyboard entry character-by-character directly through InputConnection.commitText() with zero accessibility services required!`;

export const PhoneSimulator: React.FC<{
  settings: PhoneSettings;
  onUpdateSettings: (newSettings: Partial<PhoneSettings>) => void;
}> = ({ settings, onUpdateSettings }) => {
  // Target App Tab inside phone
  const [activeApp, setActiveApp] = useState<'notes' | 'messages' | 'settings'>('notes');
  
  // Input fields inside simulator
  const [notesContent, setNotesContent] = useState<string>('Meeting Notes:\n\n');
  const [messageInput, setMessageInput] = useState<string>('');
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'user' | 'bot'; text: string }>>([
    { sender: 'bot', text: 'AutoTyper IME Keyboard ready! Focus any input field below to test.' }
  ]);
  const [searchInput, setSearchInput] = useState<string>('');

  // Currently focused input target in simulator
  const [focusedField, setFocusedField] = useState<'notes' | 'message' | 'search' | null>('notes');

  // IME Keyboard State
  const [keyboardMode, setKeyboardMode] = useState<'autotyper' | 'qwerty'>('autotyper');
  const [typingState, setTypingState] = useState<'idle' | 'typing' | 'paused' | 'completed'>('idle');
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>('Status: Ready');
  const [currentTypoInfo, setCurrentTypoInfo] = useState<string | null>(null);

  // Active typing interval ref
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const isTypingRef = useRef(false);

  // Ref for auto-scrolling
  const notesTextareaRef = useRef<HTMLTextAreaElement>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  const [copied, setCopied] = useState(false);

  // Synchronize typing state ref
  useEffect(() => {
    isTypingRef.current = typingState === 'typing';
  }, [typingState]);

  // Handle auto-scroll to bottom of input
  useEffect(() => {
    if (focusedField === 'notes' && notesTextareaRef.current) {
      notesTextareaRef.current.scrollTop = notesTextareaRef.current.scrollHeight;
    }
    if (focusedField === 'message' && chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [notesContent, messageInput, focusedField]);

  // Stop typing if input field changes or unmounts
  const stopTyping = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setTypingState('idle');
    setCurrentIndex(0);
    setStatusMessage('Status: Ready');
    setCurrentTypoInfo(null);
  };

  // Helper to append char to current target input field
  const appendCharToTarget = (char: string) => {
    if (focusedField === 'notes') {
      setNotesContent(prev => prev + char);
    } else if (focusedField === 'message') {
      setMessageInput(prev => prev + char);
    } else if (focusedField === 'search') {
      setSearchInput(prev => prev + char);
    }
  };

  // Helper to remove last char from current target (for typo deletion)
  const deleteCharFromTarget = () => {
    if (focusedField === 'notes') {
      setNotesContent(prev => prev.slice(0, -1));
    } else if (focusedField === 'message') {
      setMessageInput(prev => prev.slice(0, -1));
    } else if (focusedField === 'search') {
      setSearchInput(prev => prev.slice(0, -1));
    }
  };

  // Main typing step runner
  const executeTypingStep = (index: number) => {
    if (index >= settings.text.length) {
      setTypingState('completed');
      setStatusMessage('Status: Finished typing!');
      setCurrentTypoInfo(null);
      return;
    }

    const targetChar = settings.text[index];

    // Check if typo simulation should trigger
    const isLetter = /[a-zA-Z]/.test(targetChar);
    const shouldTypo = settings.typoSimulation && isLetter && Math.random() < 0.08;

    if (shouldTypo) {
      const qwertyNeighbors: Record<string, string[]> = {
        a: ['s', 'q', 'w'], b: ['v', 'g', 'n'], c: ['x', 'd', 'v'], d: ['s', 'e', 'f'],
        e: ['w', 'r', 'd'], f: ['d', 'r', 'g'], g: ['f', 't', 'h'], h: ['g', 'y', 'j'],
        i: ['u', 'o', 'k'], j: ['h', 'u', 'k'], k: ['j', 'i', 'l'], l: ['k', 'o', 'p'],
        m: ['n', 'j', 'k'], n: ['b', 'h', 'm'], o: ['i', 'k', 'p'], p: ['o', 'l'],
        q: ['w', 'a'], r: ['e', 'd', 'f'], s: ['a', 'w', 'd'], t: ['r', 'f', 'g'],
        u: ['y', 'h', 'i'], v: ['c', 'f', 'b'], w: ['q', 'a', 'e'], x: ['z', 's', 'c'],
        y: ['t', 'g', 'u'], z: ['a', 's', 'x']
      };
      const lower = targetChar.toLowerCase();
      const neighbors = qwertyNeighbors[lower] || ['a', 'e', 's'];
      const wrongCharRaw = neighbors[Math.floor(Math.random() * neighbors.length)];
      const wrongChar = targetChar === targetChar.toUpperCase() ? wrongCharRaw.toUpperCase() : wrongCharRaw;

      setStatusMessage(`Typo Sim: Typed '${wrongChar}' instead of '${targetChar}'`);
      setCurrentTypoInfo(`Mistake: ${wrongChar}`);
      appendCharToTarget(wrongChar);

      // Delay 1: Notice mistake
      timerRef.current = setTimeout(() => {
        setStatusMessage(`Typo Sim: deleteSurroundingText(1, 0)`);
        deleteCharFromTarget();

        // Delay 2: Correct mistake
        timerRef.current = setTimeout(() => {
          setStatusMessage(`Typo Sim: Correcting '${targetChar}'`);
          appendCharToTarget(targetChar);
          setCurrentIndex(index + 1);
          setCurrentTypoInfo(null);

          // Continue
          const delay = calculateDelay(targetChar, settings);
          setStatusMessage(`Status: Typing... (${settings.speedMs}ms)`);
          timerRef.current = setTimeout(() => {
            executeTypingStep(index + 1);
          }, delay);

        }, 120);

      }, 180);

    } else {
      // Standard character commit
      appendCharToTarget(targetChar);
      setCurrentIndex(index + 1);

      const delay = calculateDelay(targetChar, settings);
      setStatusMessage(`Status: Typing... (${settings.speedMs}ms/char)`);

      timerRef.current = setTimeout(() => {
        executeTypingStep(index + 1);
      }, delay);
    }
  };

  const calculateDelay = (char: string, config: PhoneSettings): number => {
    let base = config.speedMs + (Math.floor(Math.random() * 30) - 15);
    base = Math.max(20, base);

    if (config.randomPauses) {
      if (['.', '!', '?', ',', '\n'].includes(char) && Math.random() < 0.5) {
        base += 400 + Math.floor(Math.random() * 500);
      } else if (char === ' ' && Math.random() < 0.15) {
        base += 200 + Math.floor(Math.random() * 250);
      }
    }
    return base;
  };

  const handleStart = () => {
    if (!settings.text.trim()) {
      setStatusMessage('Error: Saved text is empty');
      return;
    }
    stopTyping();
    setTypingState('typing');
    executeTypingStep(0);
  };

  const handlePause = () => {
    if (typingState === 'typing') {
      if (timerRef.current) clearTimeout(timerRef.current);
      setTypingState('paused');
      setStatusMessage('Status: Paused');
    }
  };

  const handleResume = () => {
    if (typingState === 'paused') {
      setTypingState('typing');
      setStatusMessage('Status: Resuming...');
      executeTypingStep(currentIndex);
    }
  };

  const handleSendMessage = () => {
    if (!messageInput.trim()) return;
    setChatMessages(prev => [...prev, { sender: 'user', text: messageInput }]);
    setMessageInput('');
    setTimeout(() => {
      setChatMessages(prev => [
        ...prev, 
        { sender: 'bot', text: 'Received! AutoTyper keyboard successfully committed text via InputConnection.' }
      ]);
    }, 600);
  };

  const progressPercent = settings.text.length > 0 
    ? Math.min(100, Math.round((currentIndex / settings.text.length) * 100))
    : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left Column: Configuration & Controls Panel */}
      <div className="lg:col-span-6 space-y-6">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <SettingsIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                AutoTyper App Settings
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Saved in SharedPreferences &amp; accessed by InputMethodService
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              <Zap className="w-3.5 h-3.5 text-blue-600" />
              IME Ready
            </span>
          </div>

          {/* Text Input */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Text to Auto-Type
              </label>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                {settings.text.length} characters
              </span>
            </div>
            <textarea
              value={settings.text}
              onChange={(e) => onUpdateSettings({ text: e.target.value })}
              rows={4}
              placeholder="Paste or write custom text here..."
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all resize-y font-mono"
            />
            <div className="flex items-center gap-2">
              <button
                onClick={() => onUpdateSettings({ text: DEFAULT_TEXT })}
                className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 font-medium"
              >
                <RefreshCw className="w-3 h-3" /> Reset Sample Text
              </button>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(settings.text);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-1 font-medium ml-auto"
              >
                {copied ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                {copied ? 'Copied' : 'Copy Text'}
              </button>
            </div>
          </div>

          {/* Speed Slider */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex justify-between items-center">
              <label className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Typing Speed (Delay per char)
              </label>
              <span className="text-sm font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 rounded-lg border border-blue-200 dark:border-blue-900">
                {settings.speedMs} ms / char
              </span>
            </div>
            <input
              type="range"
              min={50}
              max={300}
              step={10}
              value={settings.speedMs}
              onChange={(e) => onUpdateSettings({ speedMs: Number(e.target.value) })}
              className="w-full accent-blue-600 cursor-pointer h-2 bg-slate-200 dark:bg-slate-700 rounded-lg"
            />
            <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 font-mono">
              <span>⚡ Fast (50ms)</span>
              <span>150ms</span>
              <span>🐢 Slow (300ms)</span>
            </div>
          </div>

          {/* Toggles */}
          <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-100/80 transition-colors">
              <div>
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 block">
                  Random Pauses
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">
                  Natural human pauses after punctuation (.!?,) &amp; spaces
                </span>
              </div>
              <input
                type="checkbox"
                checked={settings.randomPauses}
                onChange={(e) => onUpdateSettings({ randomPauses: e.target.checked })}
                className="w-5 h-5 accent-blue-600 rounded cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-100/80 transition-colors">
              <div>
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 block">
                  Typo Simulation
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">
                  Occasionally mistypes adjacent key, deletes via <code className="text-blue-600 dark:text-blue-400 font-mono">deleteSurroundingText(1,0)</code>, then corrects
                </span>
              </div>
              <input
                type="checkbox"
                checked={settings.typoSimulation}
                onChange={(e) => onUpdateSettings({ typoSimulation: e.target.checked })}
                className="w-5 h-5 accent-blue-600 rounded cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* Technical Architecture Info Box */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-bold flex items-center gap-2 text-blue-400">
            <Sparkles className="w-4 h-4 text-blue-400" />
            Android IME Architecture Principles
          </h3>
          <ul className="text-xs space-y-2 text-slate-300 leading-relaxed list-disc pl-4">
            <li>
              <strong>Standard InputMethodService:</strong> Acts as a native system keyboard. User explicitly enables it in Android Language &amp; Input settings.
            </li>
            <li>
              <strong>Direct InputConnection:</strong> Uses <code className="bg-slate-950 px-1.5 py-0.5 rounded text-blue-300 font-mono">currentInputConnection.commitText(char, 1)</code> to deliver characters directly to active text fields.
            </li>
            <li>
              <strong>Safe &amp; Policy Compliant:</strong> Zero <code className="bg-slate-950 px-1.5 py-0.5 rounded text-amber-300 font-mono">AccessibilityService</code>, zero overlays, zero root access, zero external APIs.
            </li>
          </ul>
        </div>
      </div>

      {/* Right Column: Live Android Phone Simulator Frame */}
      <div className="lg:col-span-6 flex justify-center">
        <div className="w-full max-w-[390px] bg-slate-900 rounded-[44px] p-4 shadow-2xl border-4 border-slate-800 relative">
          {/* Speaker / Camera Notch Bar */}
          <div className="absolute top-6 left-1/2 -translate-x-1/2 w-28 h-4 bg-slate-950 rounded-full z-30 flex items-center justify-center">
            <div className="w-3 h-3 rounded-full bg-slate-900 border border-slate-800 mr-2" />
            <div className="w-10 h-1.5 rounded-full bg-slate-800" />
          </div>

          {/* Screen Content Container */}
          <div className="w-full h-[680px] bg-slate-100 dark:bg-slate-950 rounded-[32px] overflow-hidden flex flex-col relative pt-7 border border-slate-800">
            
            {/* Phone Top Status Bar */}
            <div className="px-5 py-1.5 flex items-center justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-300 bg-slate-200/50 dark:bg-slate-900/50 border-b border-slate-200/80 dark:border-slate-800 z-20">
              <span>9:41</span>
              <div className="flex items-center gap-1.5 text-slate-500">
                <span className="text-[10px]">5G</span>
                <div className="w-3.5 h-2.5 rounded-sm border border-current p-0.5 flex items-center">
                  <div className="w-full h-full bg-current rounded-xs" />
                </div>
              </div>
            </div>

            {/* Target App Switcher Tabs inside Phone */}
            <div className="flex border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <button
                onClick={() => { setActiveApp('notes'); setFocusedField('notes'); }}
                className={`flex-1 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors border-b-2 ${
                  activeApp === 'notes' 
                    ? 'border-blue-600 text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-950/30' 
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <FileText className="w-3.5 h-3.5" /> Notes App
              </button>
              <button
                onClick={() => { setActiveApp('messages'); setFocusedField('message'); }}
                className={`flex-1 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors border-b-2 ${
                  activeApp === 'messages' 
                    ? 'border-blue-600 text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-950/30' 
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" /> Messages
              </button>
            </div>

            {/* App Screen Area */}
            <div className="flex-1 overflow-y-auto p-3 flex flex-col bg-slate-50 dark:bg-slate-950">
              {activeApp === 'notes' ? (
                <div className="flex-1 flex flex-col bg-white dark:bg-slate-900 rounded-xl p-3 border border-slate-200 dark:border-slate-800 shadow-xs">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5 text-amber-500" />
                      Quick Note
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {notesContent.length} chars
                    </span>
                  </div>
                  <textarea
                    ref={notesTextareaRef}
                    value={notesContent}
                    onChange={(e) => setNotesContent(e.target.value)}
                    onFocus={() => setFocusedField('notes')}
                    className="w-full flex-1 text-xs text-slate-800 dark:text-slate-200 bg-transparent resize-none focus:outline-none font-mono leading-relaxed"
                    placeholder="Focus here to test auto-typing..."
                  />
                </div>
              ) : (
                <div className="flex-1 flex flex-col justify-between space-y-2">
                  <div className="flex-1 overflow-y-auto space-y-2 p-1">
                    {chatMessages.map((msg, idx) => (
                      <div
                        key={idx}
                        className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[85%] p-2.5 rounded-2xl text-xs ${
                            msg.sender === 'user'
                              ? 'bg-blue-600 text-white rounded-br-none'
                              : 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-bl-none'
                          }`}
                        >
                          {msg.text}
                        </div>
                      </div>
                    ))}
                    <div ref={chatBottomRef} />
                  </div>

                  {/* Message Input Box */}
                  <div className="flex items-center gap-2 bg-white dark:bg-slate-900 p-2 rounded-xl border border-slate-200 dark:border-slate-800">
                    <input
                      type="text"
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      onFocus={() => setFocusedField('message')}
                      placeholder="Type a message..."
                      className="flex-1 text-xs px-2.5 py-1.5 bg-transparent text-slate-900 dark:text-slate-100 focus:outline-none"
                    />
                    <button
                      onClick={handleSendMessage}
                      className="p-1.5 bg-blue-600 text-white rounded-lg text-xs hover:bg-blue-700 transition-colors"
                    >
                      Send
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Custom InputMethodService (IME) Soft Keyboard Container */}
            <div className="bg-slate-900 border-t border-slate-800 p-3 shadow-2xl space-y-2 z-20">
              
              {/* Keyboard Top Selector Header */}
              <div className="flex items-center justify-between text-[11px] pb-1 border-b border-slate-800 text-slate-400">
                <span className="flex items-center gap-1 font-semibold text-blue-400">
                  <Smartphone className="w-3 h-3" /> AutoTyper IME Keyboard
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setKeyboardMode('autotyper')}
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors ${
                      keyboardMode === 'autotyper' 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    Auto Deck
                  </button>
                  <button
                    onClick={() => setKeyboardMode('qwerty')}
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors ${
                      keyboardMode === 'qwerty' 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    QWERTY
                  </button>
                </div>
              </div>

              {keyboardMode === 'autotyper' ? (
                /* AutoTyper IME Keyboard Panel */
                <div className="space-y-2.5">
                  {/* Status & Progress Info */}
                  <div className="flex items-center justify-between text-xs text-slate-300 font-mono">
                    <span className={`text-[11px] font-semibold flex items-center gap-1 ${
                      typingState === 'typing' ? 'text-blue-400' :
                      typingState === 'paused' ? 'text-amber-400' :
                      typingState === 'completed' ? 'text-green-400' : 'text-slate-400'
                    }`}>
                      {typingState === 'typing' && <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />}
                      {statusMessage}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {currentIndex} / {settings.text.length} ({progressPercent}%)
                    </span>
                  </div>

                  {/* Typo indicator tag */}
                  {currentTypoInfo && (
                    <div className="text-[10px] font-mono px-2 py-0.5 bg-amber-950/80 text-amber-300 rounded border border-amber-800/50 flex items-center justify-between">
                      <span>{currentTypoInfo}</span>
                      <span className="text-[9px] underline">deleteSurroundingText(1,0)</span>
                    </div>
                  )}

                  {/* Progress Bar */}
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 transition-all duration-150 rounded-full"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>

                  {/* Controls Row: Start, Pause/Resume, Stop */}
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <button
                      onClick={handleStart}
                      disabled={typingState === 'typing'}
                      className="py-2 px-3 rounded-lg bg-blue-600 hover:bg-blue-500 active:scale-95 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      Start
                    </button>

                    {typingState === 'paused' ? (
                      <button
                        onClick={handleResume}
                        className="py-2 px-3 rounded-lg bg-amber-600 hover:bg-amber-500 active:scale-95 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        Resume
                      </button>
                    ) : (
                      <button
                        onClick={handlePause}
                        disabled={typingState !== 'typing'}
                        className="py-2 px-3 rounded-lg bg-amber-600 hover:bg-amber-500 active:scale-95 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
                      >
                        <Pause className="w-3.5 h-3.5 fill-current" />
                        Pause
                      </button>
                    )}

                    <button
                      onClick={stopTyping}
                      disabled={typingState === 'idle'}
                      className="py-2 px-3 rounded-lg bg-red-600 hover:bg-red-500 active:scale-95 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
                    >
                      <Square className="w-3.5 h-3.5 fill-current" />
                      Stop
                    </button>
                  </div>
                </div>
              ) : (
                /* Interactive QWERTY Keyboard Keys View */
                <div className="space-y-1.5 pt-1">
                  {['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].map((row, rIdx) => (
                    <div key={rIdx} className="flex justify-center gap-1">
                      {row.split('').map((char) => (
                        <button
                          key={char}
                          onClick={() => appendCharToTarget(char)}
                          className="px-2 py-2 bg-slate-800 hover:bg-slate-700 active:bg-blue-600 text-slate-200 hover:text-white rounded text-xs font-semibold uppercase flex-1 max-w-[32px] transition-colors shadow-xs"
                        >
                          {char}
                        </button>
                      ))}
                    </div>
                  ))}
                  <div className="flex justify-center gap-1.5 pt-1">
                    <button
                      onClick={() => appendCharToTarget(' ')}
                      className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs font-semibold shadow-xs"
                    >
                      space
                    </button>
                    <button
                      onClick={deleteCharFromTarget}
                      className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-red-400 rounded text-xs font-semibold shadow-xs"
                    >
                      ⌫
                    </button>
                    <button
                      onClick={() => appendCharToTarget('\n')}
                      className="px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs font-semibold shadow-xs"
                    >
                      ↵
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
