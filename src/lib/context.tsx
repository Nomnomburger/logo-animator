'use client';

import React, { createContext, useContext, useReducer } from 'react';
import type { AppState, AppAction } from './types';
import { STYLE_PRESETS } from './animations';

const initialState: AppState = {
  svgContent: null,
  layers: [],
  selectedLayerId: null,
  currentPreset: 'elegant',
  isPlaying: false,
  playKey: 0,
};

function reducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'LOAD_SVG':
      return {
        ...state,
        svgContent: action.svgContent,
        layers: action.layers,
        selectedLayerId: null,
        isPlaying: false,
        playKey: 0,
      };

    case 'SELECT_LAYER':
      return { ...state, selectedLayerId: action.id };

    case 'UPDATE_LAYER_ANIMATION':
      return {
        ...state,
        layers: state.layers.map((l) =>
          l.id === action.id
            ? { ...l, animation: { ...l.animation, ...action.animation } }
            : l,
        ),
      };

    case 'TOGGLE_VISIBILITY':
      return {
        ...state,
        layers: state.layers.map((l) =>
          l.id === action.id ? { ...l, visible: !l.visible } : l,
        ),
      };

    case 'RENAME_LAYER':
      return {
        ...state,
        layers: state.layers.map((l) =>
          l.id === action.id ? { ...l, name: action.name } : l,
        ),
      };

    case 'APPLY_PRESET': {
      const preset = STYLE_PRESETS.find((p) => p.id === action.preset);
      if (!preset) return state;
      return {
        ...state,
        currentPreset: action.preset,
        layers: state.layers.map((l) => ({
          ...l,
          animation: {
            type: preset.layers[l.type].type ?? l.animation.type,
            duration: preset.layers[l.type].duration ?? l.animation.duration,
            delay: preset.layers[l.type].delay ?? l.animation.delay,
            easing: preset.layers[l.type].easing ?? l.animation.easing,
          },
        })),
      };
    }

    case 'PLAY':
      return { ...state, isPlaying: true, playKey: state.playKey + 1 };

    case 'STOP':
      return { ...state, isPlaying: false };

    case 'RESET':
      return { ...state, isPlaying: false };

    default:
      return state;
  }
}

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used within AppProvider');
  return ctx;
}
