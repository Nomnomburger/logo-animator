'use client';

import { useAppContext } from '@/lib/context';
import type { LayerType } from '@/lib/types';

function LayerTypeIcon({ type }: { type: LayerType }) {
  const className = 'flex-shrink-0';
  if (type === 'text') {
    return (
      <svg className={className} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="4 7 4 4 20 4 20 7" />
        <line x1="9" y1="20" x2="15" y2="20" />
        <line x1="12" y1="4" x2="12" y2="20" />
      </svg>
    );
  }
  if (type === 'logomark') {
    return (
      <svg className={className} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <path d="M2 17l10 5 10-5" />
        <path d="M2 12l10 5 10-5" />
      </svg>
    );
  }
  return (
    <svg className={className} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2" />
    </svg>
  );
}

function EyeIcon({ visible }: { visible: boolean }) {
  if (visible) {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    );
  }
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

function typeBadgeClasses(type: LayerType): string {
  switch (type) {
    case 'text':
      return 'bg-emerald-500/10 text-emerald-400';
    case 'logomark':
      return 'bg-violet-500/10 text-violet-400';
    default:
      return 'bg-zinc-500/10 text-zinc-400';
  }
}

export default function LayersPanel() {
  const { state, dispatch } = useAppContext();
  const { layers, selectedLayerId } = state;

  return (
    <div className="w-60 bg-[#0c0c0f] border-r border-[#1a1a1f] flex flex-col h-full select-none">
      <div className="px-4 py-3 border-b border-[#1a1a1f]">
        <h2 className="text-[11px] font-semibold text-[#52525b] uppercase tracking-widest">
          Layers
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto py-1">
        {layers.map((layer) => {
          const isSelected = layer.id === selectedLayerId;
          return (
            <div
              key={layer.id}
              onClick={() =>
                dispatch({
                  type: 'SELECT_LAYER',
                  id: isSelected ? null : layer.id,
                })
              }
              className={`
                flex items-center gap-2.5 px-3 py-2 cursor-pointer transition-colors mx-1.5 rounded-lg
                ${
                  isSelected
                    ? 'bg-indigo-500/12 text-indigo-300'
                    : 'text-[#a1a1aa] hover:bg-[#141418] hover:text-[#d4d4d8]'
                }
              `}
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  dispatch({ type: 'TOGGLE_VISIBILITY', id: layer.id });
                }}
                className={`
                  flex-shrink-0 p-0.5 rounded transition-colors
                  ${layer.visible ? 'text-[#52525b] hover:text-[#a1a1aa]' : 'text-[#2a2a30] hover:text-[#3f3f46]'}
                `}
              >
                <EyeIcon visible={layer.visible} />
              </button>

              <span
                className={`${isSelected ? 'text-indigo-400/70' : 'text-[#3f3f46]'}`}
              >
                <LayerTypeIcon type={layer.type} />
              </span>

              <span className="text-[13px] font-medium truncate flex-1">
                {layer.name}
              </span>

              <span
                className={`text-[9px] uppercase tracking-wider font-semibold px-1.5 py-0.5 rounded ${typeBadgeClasses(layer.type)}`}
              >
                {layer.type === 'logomark' ? 'mark' : layer.type}
              </span>
            </div>
          );
        })}
      </div>

      <div className="px-4 py-3 border-t border-[#1a1a1f]">
        <p className="text-[10px] text-[#2a2a30] uppercase tracking-wider font-medium">
          {layers.length} layer{layers.length !== 1 ? 's' : ''}
        </p>
      </div>
    </div>
  );
}
