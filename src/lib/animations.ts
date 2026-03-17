import type {
  AnimationConfig,
  AnimationType,
  EasingType,
  Layer,
  LayerType,
  StylePresetConfig,
} from './types';

export const ANIMATION_TYPES: { value: AnimationType; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'fade-in', label: 'Fade In' },
  { value: 'slide-up', label: 'Slide Up' },
  { value: 'slide-down', label: 'Slide Down' },
  { value: 'slide-left', label: 'Slide Left' },
  { value: 'slide-right', label: 'Slide Right' },
  { value: 'scale-up', label: 'Scale Up' },
  { value: 'rotate-in', label: 'Rotate In' },
  { value: 'bounce-in', label: 'Bounce In' },
  { value: 'blur-in', label: 'Blur In' },
  { value: 'draw', label: 'Draw / Reveal' },
];

export const EASING_TYPES: { value: EasingType; label: string }[] = [
  { value: 'linear', label: 'Linear' },
  { value: 'ease', label: 'Ease' },
  { value: 'ease-in', label: 'Ease In' },
  { value: 'ease-out', label: 'Ease Out' },
  { value: 'ease-in-out', label: 'Ease In Out' },
  { value: 'spring', label: 'Spring' },
  { value: 'bounce', label: 'Bounce' },
];

export const STYLE_PRESETS: StylePresetConfig[] = [
  {
    id: 'elegant',
    name: 'Elegant',
    description: 'Smooth fade & scale',
    icon: '✦',
    layers: {
      logomark: { type: 'scale-up', duration: 1.4, delay: 0, easing: 'ease-out' },
      text: { type: 'fade-in', duration: 1.0, delay: 0.8, easing: 'ease-out' },
      group: { type: 'fade-in', duration: 1.0, delay: 0.4, easing: 'ease-out' },
    },
  },
  {
    id: 'energetic',
    name: 'Energetic',
    description: 'Bouncy & dynamic',
    icon: '⚡',
    layers: {
      logomark: { type: 'bounce-in', duration: 1.0, delay: 0, easing: 'spring' },
      text: { type: 'slide-up', duration: 0.8, delay: 0.6, easing: 'spring' },
      group: { type: 'bounce-in', duration: 0.8, delay: 0.3, easing: 'spring' },
    },
  },
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Simple & clean',
    icon: '○',
    layers: {
      logomark: { type: 'fade-in', duration: 1.2, delay: 0, easing: 'ease' },
      text: { type: 'fade-in', duration: 1.2, delay: 0.6, easing: 'ease' },
      group: { type: 'fade-in', duration: 1.2, delay: 0.3, easing: 'ease' },
    },
  },
  {
    id: 'cinematic',
    name: 'Cinematic',
    description: 'Blur reveal & sweep',
    icon: '◈',
    layers: {
      logomark: { type: 'blur-in', duration: 1.6, delay: 0, easing: 'ease-out' },
      text: { type: 'slide-left', duration: 1.0, delay: 1.0, easing: 'ease-out' },
      group: { type: 'blur-in', duration: 1.2, delay: 0.4, easing: 'ease-out' },
    },
  },
  {
    id: 'playful',
    name: 'Playful',
    description: 'Spin & bounce',
    icon: '◎',
    layers: {
      logomark: { type: 'rotate-in', duration: 1.2, delay: 0, easing: 'spring' },
      text: { type: 'bounce-in', duration: 0.8, delay: 0.8, easing: 'bounce' },
      group: { type: 'rotate-in', duration: 1.0, delay: 0.3, easing: 'spring' },
    },
  },
  {
    id: 'dramatic',
    name: 'Dramatic',
    description: 'Stroke draw & reveal',
    icon: '◆',
    layers: {
      logomark: { type: 'draw', duration: 2.0, delay: 0, easing: 'ease-in-out' },
      text: { type: 'fade-in', duration: 1.0, delay: 1.8, easing: 'ease-out' },
      group: { type: 'draw', duration: 1.5, delay: 0.5, easing: 'ease-in-out' },
    },
  },
];

function getEasingValue(easing: EasingType): string {
  switch (easing) {
    case 'linear':
      return 'linear';
    case 'ease':
      return 'ease';
    case 'ease-in':
      return 'ease-in';
    case 'ease-out':
      return 'ease-out';
    case 'ease-in-out':
      return 'ease-in-out';
    case 'spring':
      return 'cubic-bezier(0.175, 0.885, 0.32, 1.275)';
    case 'bounce':
      return 'cubic-bezier(0.34, 1.56, 0.64, 1)';
  }
}

function getKeyframes(type: AnimationType): string {
  switch (type) {
    case 'none':
      return '';
    case 'fade-in':
      return `from { opacity: 0; } to { opacity: 1; }`;
    case 'slide-up':
      return `from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: translateY(0); }`;
    case 'slide-down':
      return `from { opacity: 0; transform: translateY(-40px); } to { opacity: 1; transform: translateY(0); }`;
    case 'slide-left':
      return `from { opacity: 0; transform: translateX(60px); } to { opacity: 1; transform: translateX(0); }`;
    case 'slide-right':
      return `from { opacity: 0; transform: translateX(-60px); } to { opacity: 1; transform: translateX(0); }`;
    case 'scale-up':
      return `from { opacity: 0; transform: scale(0.5); } to { opacity: 1; transform: scale(1); }`;
    case 'rotate-in':
      return `from { opacity: 0; transform: rotate(-180deg) scale(0.5); } to { opacity: 1; transform: rotate(0deg) scale(1); }`;
    case 'bounce-in':
      return `0% { opacity: 0; transform: scale(0.3); } 50% { opacity: 1; transform: scale(1.08); } 70% { transform: scale(0.92); } 100% { opacity: 1; transform: scale(1); }`;
    case 'blur-in':
      return `from { opacity: 0; filter: blur(20px); transform: scale(1.1); } to { opacity: 1; filter: blur(0px); transform: scale(1); }`;
    case 'draw':
      return `0% { stroke-dashoffset: 1; fill-opacity: 0; } 70% { fill-opacity: 0; stroke-dashoffset: 0; } 100% { stroke-dashoffset: 0; fill-opacity: 1; }`;
  }
}

export function generateAnimationCSS(layers: Layer[], isPlaying: boolean): string {
  if (!isPlaying) return '';

  let css = 'svg, svg * { overflow: visible !important; }\n';

  for (const layer of layers) {
    if (!layer.visible || layer.animation.type === 'none') continue;

    const keyframeName = `anim-${layer.id}`;
    const easing = getEasingValue(layer.animation.easing);
    const keyframes = getKeyframes(layer.animation.type);
    if (!keyframes) continue;

    css += `@keyframes ${keyframeName} { ${keyframes} }\n`;

    if (layer.animation.type === 'draw') {
      css += `
[data-layer-id="${layer.id}"] path,
[data-layer-id="${layer.id}"] line,
[data-layer-id="${layer.id}"] polyline,
[data-layer-id="${layer.id}"] polygon,
[data-layer-id="${layer.id}"] circle,
[data-layer-id="${layer.id}"] ellipse,
[data-layer-id="${layer.id}"] rect {
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  fill-opacity: 0;
  animation: ${keyframeName} ${layer.animation.duration}s ${easing} ${layer.animation.delay}s both;
}
`;
    } else {
      css += `[data-layer-id="${layer.id}"] { animation: ${keyframeName} ${layer.animation.duration}s ${easing} ${layer.animation.delay}s both; }\n`;
    }
  }

  return css;
}

export function getDefaultAnimation(layerType: LayerType): AnimationConfig {
  const preset = STYLE_PRESETS[0];
  const config = preset.layers[layerType];
  return {
    type: config.type ?? 'fade-in',
    duration: config.duration ?? 1,
    delay: config.delay ?? 0,
    easing: config.easing ?? 'ease-out',
  };
}
