import React, { useState } from 'react';
import { ProjectFile } from '../data/androidProjectFiles';
import { 
  Folder, FileCode, Copy, Check, Download, Search, FileText, Code2, Sparkles, Terminal
} from 'lucide-react';
import JSZip from 'jszip';

export const CodeExplorer: React.FC<{ files: ProjectFile[] }> = ({ files }) => {
  const [selectedFilePath, setSelectedFilePath] = useState<string>(files[0].path);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedPath, setCopiedPath] = useState<string | null>(null);
  const [isZipping, setIsZipping] = useState<boolean>(false);

  const selectedFile = files.find(f => f.path === selectedFilePath) || files[0];

  const filteredFiles = files.filter(f => 
    f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    f.path.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCopyCode = (content: string, path: string) => {
    navigator.clipboard.writeText(content);
    setCopiedPath(path);
    setTimeout(() => setCopiedPath(null), 2000);
  };

  const handleDownloadZip = async () => {
    try {
      setIsZipping(true);
      const zip = new JSZip();

      // Add all files to zip structure
      files.forEach(file => {
        zip.file(file.path, file.content);
      });

      // Generate zip blob
      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);

      // Trigger browser download
      const a = document.createElement('a');
      a.href = url;
      a.download = 'AutoTyperKeyboard-AndroidStudio.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to zip files:', error);
      alert('Failed to generate ZIP file.');
    } finally {
      setIsZipping(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Code2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            Android Studio Project Source Code
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Complete, production-ready Kotlin &amp; XML files for Android Studio. Ready to build.
          </p>
        </div>

        <button
          onClick={handleDownloadZip}
          disabled={isZipping}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold text-sm shadow-md transition-all disabled:opacity-50"
        >
          {isZipping ? (
            <span className="animate-spin text-lg">⏳</span>
          ) : (
            <Download className="w-4 h-4" />
          )}
          {isZipping ? 'Generating ZIP...' : 'Download Android Studio Project (.zip)'}
        </button>
      </div>

      {/* Main Code Explorer Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left File Navigation List */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 shadow-sm">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search files..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="text-xs font-semibold text-slate-400 dark:text-slate-500 px-1 uppercase tracking-wider flex justify-between">
            <span>Project Files</span>
            <span>{filteredFiles.length} files</span>
          </div>

          <div className="space-y-1 max-h-[560px] overflow-y-auto pr-1">
            {filteredFiles.map((file) => {
              const isSelected = file.path === selectedFilePath;
              return (
                <button
                  key={file.path}
                  onClick={() => setSelectedFilePath(file.path)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-mono transition-all flex items-start gap-2.5 ${
                    isSelected
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 font-semibold border border-blue-200 dark:border-blue-900'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60 border border-transparent'
                  }`}
                >
                  <FileCode className={`w-4 h-4 shrink-0 mt-0.5 ${
                    file.language === 'kotlin' ? 'text-purple-500' :
                    file.language === 'xml' ? 'text-amber-500' : 'text-slate-400'
                  }`} />
                  <div className="overflow-hidden">
                    <span className="block truncate font-bold">{file.name}</span>
                    <span className="block text-[10px] text-slate-400 dark:text-slate-500 truncate font-normal">
                      {file.path}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Code Content Viewer */}
        <div className="lg:col-span-8 bg-slate-950 text-slate-100 rounded-2xl border border-slate-800 shadow-lg overflow-hidden flex flex-col">
          {/* File Header Bar */}
          <div className="px-5 py-3.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <FileCode className="w-4 h-4 text-blue-400" />
                <span className="font-mono text-xs font-bold text-white">
                  {selectedFile.path}
                </span>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 bg-slate-800 text-blue-300 rounded border border-slate-700">
                  {selectedFile.language}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {selectedFile.description}
              </p>
            </div>

            <button
              onClick={() => handleCopyCode(selectedFile.content, selectedFile.path)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors shrink-0"
            >
              {copiedPath === selectedFile.path ? (
                <>
                  <Check className="w-3.5 h-3.5 text-green-400" />
                  <span className="text-green-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                  <span>Copy Code</span>
                </>
              )}
            </button>
          </div>

          {/* Code Viewer Body */}
          <div className="p-5 overflow-x-auto max-h-[600px] font-mono text-xs leading-relaxed text-slate-200">
            <pre>
              <code>{selectedFile.content}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
