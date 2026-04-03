import React, { useState, useRef } from 'react';

export default function Upload({ onSubmit, isLoading, error }) {
  const [files, setFiles] = useState([]);
  const [fileError, setFileError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);

  const addFiles = (incoming) => {
    setFileError('');
    const valid = [];
    let hasInvalid = false;

    for (const file of incoming) {
      if (!file.name.endsWith('.md')) {
        hasInvalid = true;
      } else {
        // Avoid duplicates by name
        if (!files.some((f) => f.name === file.name)) {
          valid.push(file);
        }
      }
    }

    if (hasInvalid) {
      setFileError('Only .md files are accepted');
    }

    if (valid.length > 0) {
      setFiles((prev) => [...prev, ...valid]);
    }
  };

  const handleInputChange = (e) => {
    addFiles(Array.from(e.target.files));
    // Reset input so the same file can be re-added after removal
    e.target.value = '';
  };

  const removeFile = (name) => {
    setFiles((prev) => prev.filter((f) => f.name !== name));
  };

  const handleSubmit = () => {
    if (files.length > 0 && !isLoading) {
      onSubmit(files);
    }
  };

  // Drag-and-drop handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    addFiles(Array.from(e.dataTransfer.files));
  };

  return (
    <div className="w-full max-w-lg mx-auto space-y-4">
      {/* Drop zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`
          cursor-pointer rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors
          ${isDragging
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
            : 'border-gray-300 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-500 bg-gray-50 dark:bg-gray-800'
          }
        `}
      >
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Drag &amp; drop <span className="font-medium text-gray-700 dark:text-gray-200">.md</span> files here, or{' '}
          <span className="text-blue-600 dark:text-blue-400 underline">browse</span>
        </p>
        <input
          ref={inputRef}
          type="file"
          accept=".md"
          multiple
          className="hidden"
          onChange={handleInputChange}
        />
      </div>

      {/* Inline file-type error */}
      {fileError && (
        <p className="text-sm text-red-500 dark:text-red-400">{fileError}</p>
      )}

      {/* Global error from parent */}
      {error && (
        <p className="text-sm text-red-500 dark:text-red-400">{error}</p>
      )}

      {/* File list */}
      {files.length > 0 && (
        <ul className="space-y-2">
          {files.map((file) => (
            <li
              key={file.name}
              className="flex items-center justify-between rounded-lg bg-gray-100 dark:bg-gray-700 px-4 py-2 text-sm"
            >
              <span className="truncate text-gray-800 dark:text-gray-100">{file.name}</span>
              <button
                onClick={() => removeFile(file.name)}
                aria-label={`Remove ${file.name}`}
                className="ml-3 flex-shrink-0 text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Submit button */}
      <button
        onClick={handleSubmit}
        disabled={isLoading || files.length === 0}
        className={`
          w-full flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors
          ${isLoading || files.length === 0
            ? 'cursor-not-allowed bg-blue-300 dark:bg-blue-800 text-white'
            : 'bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white'
          }
        `}
      >
        {isLoading && (
          <svg
            className="h-4 w-4 animate-spin"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
        )}
        Analyze
      </button>
    </div>
  );
}
