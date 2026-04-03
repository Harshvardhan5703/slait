import React, { useState } from 'react';
import Upload from './components/Upload';
import Dashboard from './components/Dashboard';

export default function App() {
  const [theme, setTheme] = useState('light');
  const [evaluations, setEvaluations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [globalError, setGlobalError] = useState(null);
  const [fileErrors, setFileErrors] = useState([]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleSubmit = async (files) => {
    setIsLoading(true);
    setGlobalError(null);
    setFileErrors([]);

    const results = [];
    const errors = [];

    let networkFailure = false;

    await Promise.all(
      files.map(async (file) => {
        let content;
        try {
          content = await file.text();
        } catch {
          errors.push({ filename: file.name, error: 'Failed to read file.' });
          return;
        }

        try {
          const res = await fetch('http://localhost:3001/evaluate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ filename: file.name, content }),
          });

          if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            errors.push({
              filename: file.name,
              error: data.error || `Server error (${res.status})`,
            });
            return;
          }

          const data = await res.json();
          results.push({ filename: file.name, evaluation: data.evaluation ?? data });
        } catch {
          networkFailure = true;
        }
      })
    );

    if (networkFailure) {
      setGlobalError('Could not reach the server. Please try again.');
      setIsLoading(false);
      return;
    }

    setFileErrors(errors);
    if (results.length > 0) {
      setEvaluations(results);
    }
    setIsLoading(false);
  };

  const handleReset = () => {
    setEvaluations([]);
    setFileErrors([]);
    setGlobalError(null);
  };

  const showDashboard = evaluations.length > 0;

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors">
        {/* Header */}
        <header className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h1 className="text-xl font-bold">AI Workflow Evaluator</h1>
          <button
            onClick={toggleTheme}
            className="px-3 py-1 rounded border border-gray-300 dark:border-gray-600 text-sm hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            aria-label="Toggle theme"
          >
            {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
          </button>
        </header>

        {/* Main */}
        <main className="max-w-5xl mx-auto px-4 py-8">
          {/* Per-file errors */}
          {fileErrors.length > 0 && (
            <div className="mb-6 space-y-2">
              {fileErrors.map(({ filename, error }) => (
                <div
                  key={filename}
                  className="rounded-lg border border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/20 px-4 py-3 text-sm text-red-700 dark:text-red-300"
                >
                  <span className="font-medium">{filename}:</span> {error}
                </div>
              ))}
            </div>
          )}

          {/* Back button */}
          {showDashboard && (
            <button
              onClick={handleReset}
              className="mb-6 flex items-center gap-1 text-sm text-blue-600 dark:text-blue-400 hover:underline"
            >
              ← Analyze another
            </button>
          )}

          {/* View routing */}
          {showDashboard ? (
            <Dashboard results={evaluations} />
          ) : (
            <Upload
              onSubmit={handleSubmit}
              isLoading={isLoading}
              error={globalError}
            />
          )}
        </main>
      </div>
    </div>
  );
}
