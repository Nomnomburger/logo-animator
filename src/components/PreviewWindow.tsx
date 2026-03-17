'use client';

import { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { useAppContext } from '@/lib/context';
import { generateAnimationCSS } from '@/lib/animations';

export default function PreviewWindow() {
  const { state, dispatch } = useAppContext();
  const { svgContent, layers, isPlaying, playKey } = state;
  const [elapsed, setElapsed] = useState(0);

  const styleRef = useRef<HTMLStyleElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef(0);
  const startRef = useRef(0);
  const loopTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();
  const isFirstLoad = useRef(true);

  const activeLayers = useMemo(
    () => layers.filter((l) => l.visible && l.animation.type !== 'none'),
    [layers],
  );

  const totalDuration = useMemo(
    () =>
      activeLayers.length > 0
        ? Math.max(
            ...activeLayers.map(
              (l) => l.animation.delay + l.animation.duration,
            ),
          )
        : 1,
    [activeLayers],
  );

  const timelineScale = Math.max(totalDuration * 1.15, 3);

  const animCSS = useMemo(
    () => generateAnimationCSS(layers, true),
    [layers],
  );

  const visibilityCSS = useMemo(
    () =>
      layers
        .filter((l) => !l.visible)
        .map((l) => `[data-layer-id="${l.id}"] { display: none !important; }`)
        .join('\n'),
    [layers],
  );

  const animConfigKey = useMemo(
    () => JSON.stringify(layers.map((l) => l.animation)),
    [layers],
  );
  const prevAnimConfig = useRef(animConfigKey);

  // ── Core: imperatively restart CSS animations + start timer in one sync block ──
  const kickAnimation = useCallback(() => {
    const styleEl = styleRef.current;
    const wrapperEl = wrapperRef.current;
    if (!styleEl || !wrapperEl) return;

    cancelAnimationFrame(rafRef.current);
    clearTimeout(loopTimerRef.current);

    // 1. Strip all animation CSS so the browser clears running animations
    styleEl.textContent = visibilityCSS;
    // 2. Force synchronous reflow — the browser now knows animations are gone
    void wrapperEl.offsetHeight;
    // 3. Re-inject animation CSS — animations start from their `from` state NOW
    styleEl.textContent = animCSS + '\n' + visibilityCSS;
    // 4. Record start time in the same synchronous block → perfectly in sync
    startRef.current = performance.now();
    setElapsed(0);

    const tick = () => {
      const e = (performance.now() - startRef.current) / 1000;
      if (e < totalDuration) {
        setElapsed(e);
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setElapsed(totalDuration);
        loopTimerRef.current = setTimeout(
          () => dispatch({ type: 'PLAY' }),
          1400,
        );
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [animCSS, visibilityCSS, totalDuration, dispatch]);

  const stopAnimation = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    clearTimeout(loopTimerRef.current);
    setElapsed(0);
    const styleEl = styleRef.current;
    if (styleEl) {
      styleEl.textContent = visibilityCSS;
    }
  }, [visibilityCSS]);

  // Keep refs current so the play/stop effect doesn't re-run on every layer tweak
  const kickRef = useRef(kickAnimation);
  kickRef.current = kickAnimation;
  const stopRef = useRef(stopAnimation);
  stopRef.current = stopAnimation;

  // ── React to PLAY / STOP dispatches ──
  useEffect(() => {
    if (isPlaying) {
      kickRef.current();
    } else {
      stopRef.current();
    }
    return () => {
      cancelAnimationFrame(rafRef.current);
      clearTimeout(loopTimerRef.current);
    };
  }, [isPlaying, playKey]);

  // ── Auto-play once on first SVG load ──
  useEffect(() => {
    if (svgContent && isFirstLoad.current) {
      isFirstLoad.current = false;
      prevAnimConfig.current = animConfigKey;
      // Small delay so the SVG DOM is ready before we kick
      requestAnimationFrame(() => dispatch({ type: 'PLAY' }));
    }
  }, [svgContent, dispatch, animConfigKey]);

  // ── Auto-replay when layer animation settings change ──
  useEffect(() => {
    if (isFirstLoad.current) return;
    if (prevAnimConfig.current !== animConfigKey && svgContent) {
      prevAnimConfig.current = animConfigKey;
      clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(
        () => dispatch({ type: 'PLAY' }),
        250,
      );
    }
    return () => clearTimeout(debounceRef.current);
  }, [animConfigKey, svgContent, dispatch]);

  const handlePlayToggle = useCallback(() => {
    clearTimeout(debounceRef.current);
    clearTimeout(loopTimerRef.current);
    prevAnimConfig.current = animConfigKey;
    if (isPlaying) {
      dispatch({ type: 'RESET' });
    } else {
      dispatch({ type: 'PLAY' });
    }
  }, [isPlaying, dispatch, animConfigKey]);

  // ── Derived values ──
  const progress =
    totalDuration > 0 ? Math.min(elapsed / totalDuration, 1) : 0;
  const playheadPct = Math.min((elapsed / timelineScale) * 100, 100);

  const layerColors = [
    '#818cf8', '#a78bfa', '#c084fc', '#f0abfc', '#67e8f9', '#6ee7b7',
  ];
  const labelOffset = '4.5rem';

  return (
    <div className="flex-1 flex flex-col bg-[#08080a] h-full min-w-0">
      {/* Preview canvas */}
      <div className="flex-1 flex items-center justify-center p-6 relative">
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'radial-gradient(circle, #fff 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />
        {svgContent && (
          <div
            ref={wrapperRef}
            className="relative flex items-center justify-center"
            style={{ width: '55%', maxWidth: '500px', maxHeight: '50vh' }}
          >
            {/* Imperatively managed — React won't touch textContent */}
            <style ref={styleRef} />
            <div
              className="w-full h-full flex items-center justify-center"
              style={{ overflow: 'visible' }}
              dangerouslySetInnerHTML={{ __html: svgContent }}
            />
          </div>
        )}
      </div>

      {/* Transport bar */}
      <div className="border-t border-[#1a1a1f] bg-[#0a0a0d] px-5 pt-3 pb-3">
        {/* Mini-timeline */}
        {activeLayers.length > 0 && (
          <div className="mb-3 relative">
            <div className="space-y-1">
              {activeLayers.map((l, i) => {
                const startPct = (l.animation.delay / timelineScale) * 100;
                const widthPct = (l.animation.duration / timelineScale) * 100;
                const color = layerColors[i % layerColors.length];
                const isSelected = l.id === state.selectedLayerId;
                return (
                  <div
                    key={l.id}
                    className="flex items-center gap-2 cursor-pointer"
                    onClick={() =>
                      dispatch({
                        type: 'SELECT_LAYER',
                        id: isSelected ? null : l.id,
                      })
                    }
                  >
                    <span className="text-[10px] text-[#52525b] w-16 truncate text-right font-medium shrink-0">
                      {l.name}
                    </span>
                    <div className="flex-1 h-4 bg-[#111114] rounded-sm relative overflow-hidden">
                      <div
                        className="absolute top-0.5 bottom-0.5 rounded-sm"
                        style={{
                          left: `${startPct}%`,
                          width: `${widthPct}%`,
                          backgroundColor: color,
                          opacity: isSelected ? 0.85 : 0.45,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Single playhead spanning all tracks */}
            <div
              className="absolute top-0 bottom-0 pointer-events-none"
              style={{
                left: `calc(${labelOffset} + (100% - ${labelOffset}) * ${playheadPct / 100})`,
                zIndex: 10,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  left: '-1px',
                  top: 0,
                  bottom: 0,
                  width: '2px',
                  background: '#fff',
                  borderRadius: '1px',
                  opacity: isPlaying || elapsed > 0 ? 0.9 : 0.15,
                  boxShadow: '0 0 8px rgba(255,255,255,0.4)',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  left: '-3px',
                  top: '-3px',
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: '#fff',
                  opacity: isPlaying || elapsed > 0 ? 1 : 0.2,
                }}
              />
            </div>
          </div>
        )}

        {/* Controls row */}
        <div className="flex items-center gap-3">
          <button
            onClick={handlePlayToggle}
            className="w-8 h-8 rounded-lg bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white flex items-center justify-center transition-colors flex-shrink-0"
          >
            {isPlaying ? (
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
            ) : (
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="6 3 20 12 6 21 6 3" />
              </svg>
            )}
          </button>

          <div className="flex-1 relative h-1.5 bg-[#1a1a1f] rounded-full">
            <div
              className="absolute inset-y-0 left-0 bg-indigo-600 rounded-full"
              style={{ width: `${progress * 100}%` }}
            />
            <div
              className="absolute top-1/2 -translate-y-1/2 rounded-full bg-white border-2 border-indigo-500"
              style={{
                width: '10px',
                height: '10px',
                left: `calc(${progress * 100}% - 5px)`,
              }}
            />
          </div>

          <span className="text-[11px] text-[#52525b] font-mono tabular-nums flex-shrink-0">
            {elapsed > 0
              ? `${Math.min(elapsed, totalDuration).toFixed(1)}s`
              : '0.0s'}
            <span className="text-[#27272a] mx-0.5">/</span>
            {totalDuration.toFixed(1)}s
          </span>
        </div>
      </div>
    </div>
  );
}
