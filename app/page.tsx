'use client';

import { useState, useRef } from 'react';
import { Copy, Download, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function Home() {
  const [repoUrl, setRepoUrl] = useState('');
  const [description, setDescription] = useState('');
  const [techStack, setTechStack] = useState('');
  const [readme, setReadme] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setReadme('');
    setLoading(true);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          repoUrl: repoUrl.trim(),
          description: description.trim() || undefined,
          techStack: techStack
            .split(',')
            .map(s => s.trim())
            .filter(Boolean),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to generate README');
        return;
      }

      setReadme(data.readme);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!readme) return;
    try {
      await navigator.clipboard.writeText(readme);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      setError('Failed to copy to clipboard');
    }
  };

  const handleDownload = () => {
    if (!readme) return;
    const element = document.createElement('a');
    const file = new Blob([readme], { type: 'text/markdown' });
    element.href = URL.createObjectURL(file);
    element.download = 'README.md';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="border-b border-slate-700 bg-slate-900/50 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <h1 className="text-4xl font-bold text-white mb-2">README Auto-Generator</h1>
          <p className="text-slate-400">
            Generate professional README.md files instantly using AI
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Form Section */}
          <div>
            <div className="bg-slate-800 rounded-lg border border-slate-700 p-8">
              <h2 className="text-xl font-semibold text-white mb-6">Project Details</h2>

              <form onSubmit={handleGenerate} className="space-y-5">
                {/* Repo URL */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    GitHub Repository URL *
                  </label>
                  <input
                    type="text"
                    placeholder="https://github.com/username/repo"
                    value={repoUrl}
                    onChange={e => setRepoUrl(e.target.value)}
                    disabled={loading}
                    className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none transition disabled:opacity-50"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Project Description (optional)
                  </label>
                  <textarea
                    placeholder="Brief description of what your project does..."
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    disabled={loading}
                    rows={3}
                    className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none transition disabled:opacity-50 resize-none"
                  />
                </div>

                {/* Tech Stack */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Tech Stack (optional)
                  </label>
                  <input
                    type="text"
                    placeholder="React, Node.js, TypeScript, PostgreSQL (comma-separated)"
                    value={techStack}
                    onChange={e => setTechStack(e.target.value)}
                    disabled={loading}
                    className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none transition disabled:opacity-50"
                  />
                </div>

                {/* Error Message */}
                {error && (
                  <div className="flex items-start gap-3 p-4 bg-red-900/20 border border-red-700/50 rounded-lg">
                    <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-red-200">{error}</p>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={!repoUrl || loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-semibold py-3 px-4 rounded-lg transition flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    'Generate README'
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Preview Section */}
          <div className="flex flex-col">
            {readme ? (
              <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden flex flex-col h-full">
                {/* Toolbar */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700 bg-slate-700/50">
                  <h3 className="font-semibold text-white">README.md</h3>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleCopy}
                      className="p-2 hover:bg-slate-600 rounded-lg transition text-slate-300 hover:text-white"
                      title="Copy to clipboard"
                    >
                      {copied ? (
                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                      ) : (
                        <Copy className="w-5 h-5" />
                      )}
                    </button>
                    <button
                      onClick={handleDownload}
                      className="p-2 hover:bg-slate-600 rounded-lg transition text-slate-300 hover:text-white"
                      title="Download as .md"
                    >
                      <Download className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-auto p-6">
                  <textarea
                    ref={textareaRef}
                    value={readme}
                    readOnly
                    className="w-full h-full bg-slate-900 text-slate-200 font-mono text-sm p-4 rounded border border-slate-700 resize-none focus:outline-none"
                  />
                </div>
              </div>
            ) : (
              <div className="bg-slate-800 rounded-lg border border-slate-700 p-8 flex items-center justify-center h-96">
                <p className="text-slate-400 text-center">
                  {loading
                    ? 'Analyzing your repository...'
                    : 'Your generated README will appear here'}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 text-center text-slate-400 text-sm">
          <p>Built with ❤️ to make documentation effortless</p>
        </div>
      </div>
    </div>
  );
}
