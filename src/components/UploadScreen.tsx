'use client';

import { useCallback, useState, useRef } from 'react';
import { useAppContext } from '@/lib/context';
import { parseSVG } from '@/lib/svg-parser';

export default function UploadScreen() {
  const { dispatch } = useAppContext();
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File) => {
      if (!file.name.endsWith('.svg') && file.type !== 'image/svg+xml') {
        setError('Please upload an SVG file');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const svgString = e.target?.result as string;
          const { svgContent, layers } = parseSVG(svgString);
          dispatch({ type: 'LOAD_SVG', svgContent, layers });
          setError(null);
        } catch {
          setError("Failed to parse SVG. Make sure it's a valid SVG file.");
        }
      };
      reader.readAsText(file);
    },
    [dispatch],
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#08080a] relative overflow-hidden">
      <div className="absolute top-1/4 -left-40 w-[500px] h-[500px] bg-indigo-600/8 rounded-full blur-[140px]" />
      <div className="absolute bottom-1/4 -right-40 w-[500px] h-[500px] bg-violet-600/6 rounded-full blur-[140px]" />

      <div className="relative z-10 text-center max-w-xl mx-auto px-6">
        <div className="inline-flex items-center gap-2 mb-6 px-3 py-1.5 rounded-full bg-[#141418] border border-[#1e1e23]">
          <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
          <span className="text-xs text-[#71717a] font-medium">SVG Logo Animator</span>
        </div>

        <h1 className="text-5xl font-bold text-white tracking-tight mb-3">
          Logo Animator
        </h1>
        <p className="text-[#71717a] text-lg mb-12">
          Upload your SVG logo and bring it to life with cinematic animations
        </p>

        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`
            relative group cursor-pointer rounded-2xl border-2 border-dashed
            transition-all duration-300 p-16
            ${
              isDragging
                ? 'border-indigo-500 bg-indigo-500/8 scale-[1.02]'
                : 'border-[#27272a] bg-[#0c0c0f] hover:border-[#3f3f46] hover:bg-[#111114]'
            }
          `}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".svg,image/svg+xml"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
            className="hidden"
          />

          <div className="flex flex-col items-center gap-5">
            <div
              className={`
              w-16 h-16 rounded-2xl flex items-center justify-center transition-all
              ${isDragging ? 'bg-indigo-500/15 scale-110' : 'bg-[#18181d] group-hover:bg-[#1e1e25]'}
            `}
            >
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`transition-colors ${isDragging ? 'text-indigo-400' : 'text-[#52525b] group-hover:text-[#71717a]'}`}
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </div>

            <div>
              <p className="text-[#d4d4d8] font-medium text-base">
                {isDragging ? 'Drop your SVG here' : 'Drop your SVG logo here'}
              </p>
              <p className="text-[#52525b] text-sm mt-1.5">or click to browse files</p>
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-5 text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
            {error}
          </div>
        )}

        <p className="mt-8 text-[#3f3f46] text-xs">
          SVG files with grouped elements work best for multi-layer animations
        </p>
      </div>
    </div>
  );
}
