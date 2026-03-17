'use client';

import { useAppContext } from '@/lib/context';
import UploadScreen from './UploadScreen';
import LayersPanel from './LayersPanel';
import PreviewWindow from './PreviewWindow';
import ControlsPanel from './ControlsPanel';

export default function AnimatorApp() {
  const { state, dispatch } = useAppContext();

  if (!state.svgContent) {
    return <UploadScreen />;
  }

  return (
    <div className="h-screen flex flex-col bg-[#08080a] overflow-hidden">
      {/* Header */}
      <header className="h-11 border-b border-[#1a1a1f] bg-[#0a0a0d] flex items-center px-4 flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
          <h1 className="text-[13px] font-semibold text-[#a1a1aa] tracking-tight">
            Logo Animator
          </h1>
        </div>
        <div className="ml-auto flex items-center gap-1">
          <button
            onClick={() => dispatch({ type: 'PLAY' })}
            className="text-[12px] text-[#52525b] hover:text-[#a1a1aa] transition-colors px-2.5 py-1 rounded-md hover:bg-[#141418]"
          >
            Replay
          </button>
          <div className="w-px h-4 bg-[#1a1a1f] mx-1" />
          <button
            onClick={() => window.location.reload()}
            className="text-[12px] text-[#52525b] hover:text-[#a1a1aa] transition-colors px-2.5 py-1 rounded-md hover:bg-[#141418]"
          >
            New Logo
          </button>
        </div>
      </header>

      {/* Three-panel layout */}
      <div className="flex-1 flex min-h-0">
        <LayersPanel />
        <PreviewWindow />
        <ControlsPanel />
      </div>
    </div>
  );
}
