'use client';

import { useAppContext } from '@/lib/context';
import { STYLE_PRESETS, ANIMATION_TYPES, EASING_TYPES } from '@/lib/animations';
import type { AnimationType, EasingType } from '@/lib/types';

export default function ControlsPanel() {
  const { state, dispatch } = useAppContext();
  const { layers, selectedLayerId, currentPreset } = state;
  const selectedLayer = layers.find((l) => l.id === selectedLayerId);

  return (
    <div className="w-72 bg-[#0c0c0f] border-l border-[#1a1a1f] flex flex-col h-full overflow-y-auto select-none">
      {/* Presets */}
      <div className="px-4 py-3 border-b border-[#1a1a1f]">
        <h2 className="text-[11px] font-semibold text-[#52525b] uppercase tracking-widest">
          Animation Style
        </h2>
      </div>

      <div className="p-3 border-b border-[#1a1a1f]">
        <div className="grid grid-cols-2 gap-2">
          {STYLE_PRESETS.map((preset) => {
            const active = currentPreset === preset.id;
            return (
              <button
                key={preset.id}
                onClick={() =>
                  dispatch({ type: 'APPLY_PRESET', preset: preset.id })
                }
                className={`
                  text-left p-3 rounded-xl border transition-all
                  ${
                    active
                      ? 'border-indigo-500/40 bg-indigo-500/8'
                      : 'border-[#1a1a1f] bg-[#111114] hover:border-[#27272a] hover:bg-[#141418]'
                  }
                `}
              >
                <span className="text-base block mb-1.5 leading-none">{preset.icon}</span>
                <span
                  className={`text-[13px] font-medium block ${active ? 'text-indigo-300' : 'text-[#d4d4d8]'}`}
                >
                  {preset.name}
                </span>
                <span className="text-[11px] text-[#52525b] block mt-0.5 leading-snug">
                  {preset.description}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Layer controls */}
      {selectedLayer ? (
        <>
          <div className="px-4 py-3 border-b border-[#1a1a1f]">
            <h2 className="text-[11px] font-semibold text-[#52525b] uppercase tracking-widest">
              Layer Settings
            </h2>
            <p className="text-sm text-[#a1a1aa] mt-1 font-medium">
              {selectedLayer.name}
            </p>
          </div>

          <div className="p-4 space-y-5">
            {/* Animation type */}
            <div>
              <label className="text-[11px] font-semibold text-[#52525b] uppercase tracking-wider block mb-2">
                Animation
              </label>
              <div className="relative">
                <select
                  value={selectedLayer.animation.type}
                  onChange={(e) =>
                    dispatch({
                      type: 'UPDATE_LAYER_ANIMATION',
                      id: selectedLayer.id,
                      animation: { type: e.target.value as AnimationType },
                    })
                  }
                  className="w-full bg-[#111114] border border-[#1a1a1f] rounded-lg px-3 py-2 text-sm text-[#d4d4d8] focus:outline-none focus:border-indigo-500/50 appearance-none cursor-pointer hover:border-[#27272a] transition-colors"
                >
                  {ANIMATION_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
                <svg
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#3f3f46] pointer-events-none"
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
            </div>

            {/* Duration */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-[11px] font-semibold text-[#52525b] uppercase tracking-wider">
                  Duration
                </label>
                <span className="text-[11px] text-[#3f3f46] font-mono tabular-nums">
                  {selectedLayer.animation.duration.toFixed(1)}s
                </span>
              </div>
              <input
                type="range"
                min="0.1"
                max="3"
                step="0.1"
                value={selectedLayer.animation.duration}
                onChange={(e) =>
                  dispatch({
                    type: 'UPDATE_LAYER_ANIMATION',
                    id: selectedLayer.id,
                    animation: { duration: parseFloat(e.target.value) },
                  })
                }
                className="w-full accent-indigo-600 h-1"
              />
            </div>

            {/* Delay */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-[11px] font-semibold text-[#52525b] uppercase tracking-wider">
                  Delay
                </label>
                <span className="text-[11px] text-[#3f3f46] font-mono tabular-nums">
                  {selectedLayer.animation.delay.toFixed(1)}s
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="4.5"
                step="0.1"
                value={selectedLayer.animation.delay}
                onChange={(e) =>
                  dispatch({
                    type: 'UPDATE_LAYER_ANIMATION',
                    id: selectedLayer.id,
                    animation: { delay: parseFloat(e.target.value) },
                  })
                }
                className="w-full accent-indigo-600 h-1"
              />
            </div>

            {/* Easing */}
            <div>
              <label className="text-[11px] font-semibold text-[#52525b] uppercase tracking-wider block mb-2">
                Easing
              </label>
              <div className="relative">
                <select
                  value={selectedLayer.animation.easing}
                  onChange={(e) =>
                    dispatch({
                      type: 'UPDATE_LAYER_ANIMATION',
                      id: selectedLayer.id,
                      animation: { easing: e.target.value as EasingType },
                    })
                  }
                  className="w-full bg-[#111114] border border-[#1a1a1f] rounded-lg px-3 py-2 text-sm text-[#d4d4d8] focus:outline-none focus:border-indigo-500/50 appearance-none cursor-pointer hover:border-[#27272a] transition-colors"
                >
                  {EASING_TYPES.map((e) => (
                    <option key={e.value} value={e.value}>
                      {e.label}
                    </option>
                  ))}
                </select>
                <svg
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#3f3f46] pointer-events-none"
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center">
            <div className="w-10 h-10 rounded-xl bg-[#111114] flex items-center justify-center mx-auto mb-3">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-[#27272a]"
              >
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
              </svg>
            </div>
            <p className="text-[#3f3f46] text-sm">
              Select a layer to edit its animation
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
