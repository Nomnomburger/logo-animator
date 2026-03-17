export type LayerType = 'logomark' | 'text' | 'group';

export interface Layer {
  id: string;
  name: string;
  type: LayerType;
  visible: boolean;
  animation: AnimationConfig;
}

export interface AnimationConfig {
  type: AnimationType;
  duration: number;
  delay: number;
  easing: EasingType;
}

export type AnimationType =
  | 'none'
  | 'fade-in'
  | 'slide-up'
  | 'slide-down'
  | 'slide-left'
  | 'slide-right'
  | 'scale-up'
  | 'rotate-in'
  | 'bounce-in'
  | 'blur-in'
  | 'draw';

export type EasingType =
  | 'linear'
  | 'ease'
  | 'ease-in'
  | 'ease-out'
  | 'ease-in-out'
  | 'spring'
  | 'bounce';

export type StylePreset =
  | 'elegant'
  | 'energetic'
  | 'minimal'
  | 'cinematic'
  | 'playful'
  | 'dramatic';

export interface StylePresetConfig {
  id: StylePreset;
  name: string;
  description: string;
  icon: string;
  layers: Record<LayerType, Partial<AnimationConfig>>;
}

export interface AppState {
  svgContent: string | null;
  layers: Layer[];
  selectedLayerId: string | null;
  currentPreset: StylePreset;
  isPlaying: boolean;
  playKey: number;
}

export type AppAction =
  | { type: 'LOAD_SVG'; svgContent: string; layers: Layer[] }
  | { type: 'SELECT_LAYER'; id: string | null }
  | { type: 'UPDATE_LAYER_ANIMATION'; id: string; animation: Partial<AnimationConfig> }
  | { type: 'TOGGLE_VISIBILITY'; id: string }
  | { type: 'RENAME_LAYER'; id: string; name: string }
  | { type: 'APPLY_PRESET'; preset: StylePreset }
  | { type: 'PLAY' }
  | { type: 'STOP' }
  | { type: 'RESET' };
