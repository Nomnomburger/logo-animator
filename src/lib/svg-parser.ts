import type { Layer, LayerType } from './types';
import { getDefaultAnimation, STYLE_PRESETS } from './animations';

let layerCounter = 0;

function generateId(): string {
  return `layer-${++layerCounter}`;
}

const STRUCTURAL_TAGS = new Set([
  'defs', 'style', 'title', 'desc', 'metadata', 'clippath', 'mask',
  'lineargradient', 'radialgradient', 'pattern', 'filter', 'symbol', 'marker',
]);

function getContentChildren(el: Element): Element[] {
  return Array.from(el.children).filter(
    (c) => !STRUCTURAL_TAGS.has(c.tagName.toLowerCase()),
  );
}

function isTextElement(el: Element): boolean {
  const tag = el.tagName.toLowerCase();
  if (tag === 'text' || tag === 'tspan') return true;
  if (el.querySelector('text, tspan')) return true;
  if (el.getAttribute('font-family') || el.getAttribute('font-size')) return true;
  return false;
}

function classifyElement(el: Element): LayerType {
  if (isTextElement(el)) return 'text';
  const shapes = el.querySelectorAll(
    'path, circle, ellipse, rect, polygon, polyline, line',
  );
  if (shapes.length > 0) return 'logomark';
  if (el.tagName.toLowerCase() === 'path') return 'logomark';
  return 'group';
}

function generateLayerName(
  el: Element,
  type: LayerType,
  index: number,
  total: number,
): string {
  const id = el.getAttribute('id');
  if (id && !/^(layer|g|group|svg|clip|path)\d*$/i.test(id)) {
    return id
      .replace(/[-_]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase())
      .trim();
  }

  const label =
    el.getAttribute('aria-label') || el.getAttribute('inkscape:label');
  if (label) return label;

  if (total === 1) return 'Logo';

  switch (type) {
    case 'text':
      return index > 1 ? `Text ${index}` : 'Text';
    case 'logomark':
      return index > 1 ? `Element ${index}` : 'Logomark';
    case 'group':
      return `Group ${index}`;
  }
}

function addPathLengthAttributes(el: Element): void {
  const shapes = el.querySelectorAll(
    'path, line, polyline, polygon, circle, ellipse, rect',
  );
  shapes.forEach((shape) => {
    if (!shape.getAttribute('pathLength')) {
      shape.setAttribute('pathLength', '1');
    }
  });
  if (el.tagName.toLowerCase() === 'path' && !el.getAttribute('pathLength')) {
    el.setAttribute('pathLength', '1');
  }
}

/**
 * Drill down through single-child wrapper groups to find the level where
 * content actually diverges into multiple siblings. Preserves accumulated
 * transforms from the wrapper chain.
 */
function findMeaningfulLevel(root: Element): {
  children: Element[];
  transforms: string[];
} {
  const transforms: string[] = [];
  let current = root;

  for (;;) {
    const children = getContentChildren(current);

    if (children.length === 1 && children[0].tagName.toLowerCase() === 'g') {
      const t = children[0].getAttribute('transform');
      if (t) transforms.push(t);
      current = children[0];
      continue;
    }

    return { children, transforms };
  }
}

/**
 * Extract an approximate horizontal center for an element so we can
 * cluster spatially-separated parts of the logo.
 */
function getApproxX(el: Element): number | null {
  const x = el.getAttribute('x');
  if (x) return parseFloat(x);

  const cx = el.getAttribute('cx');
  if (cx) return parseFloat(cx);

  const transform = el.getAttribute('transform');
  if (transform) {
    const tl = transform.match(/translate\(\s*([-\d.]+)/);
    if (tl) return parseFloat(tl[1]);
    const mx = transform.match(
      /matrix\(\s*[-\d.]+[\s,]+[-\d.]+[\s,]+[-\d.]+[\s,]+[-\d.]+[\s,]+([-\d.]+)/,
    );
    if (mx) return parseFloat(mx[1]);
  }

  const d = el.getAttribute('d');
  if (d) {
    const m = d.match(/[Mm]\s*([-\d.]+)/);
    if (m) return parseFloat(m[1]);
  }

  const children = getContentChildren(el);
  if (children.length > 0) {
    const xs = children.map(getApproxX).filter((v): v is number => v !== null);
    if (xs.length > 0) return xs.reduce((a, b) => a + b, 0) / xs.length;
  }

  return null;
}

/**
 * Given a flat list of elements, split them into 2 spatial clusters using the
 * largest horizontal gap. Returns null if no clear gap exists.
 */
function spatialSplit(elements: Element[]): [Element[], Element[]] | null {
  const items = elements.map((el, i) => ({ el, x: getApproxX(el) ?? i * 10 }));
  items.sort((a, b) => a.x - b.x);

  if (items.length < 2) return null;

  const totalExtent = items[items.length - 1].x - items[0].x;
  if (totalExtent <= 0) return null;

  let maxGap = 0;
  let gapIdx = -1;
  for (let i = 1; i < items.length; i++) {
    const gap = items[i].x - items[i - 1].x;
    if (gap > maxGap) {
      maxGap = gap;
      gapIdx = i;
    }
  }

  if (gapIdx > 0 && maxGap / totalExtent > 0.12) {
    return [
      items.slice(0, gapIdx).map((p) => p.el),
      items.slice(gapIdx).map((p) => p.el),
    ];
  }

  return null;
}

/**
 * Guess whether a cluster of paths is outlined text.
 * Text outlines tend to have many small, horizontally-spread paths.
 */
function looksLikeText(elements: Element[]): boolean {
  let pathCount = 0;
  for (const el of elements) {
    if (el.tagName.toLowerCase() === 'path') pathCount++;
    pathCount += el.querySelectorAll('path').length;
  }
  return pathCount >= 4;
}

function wrapInGroup(
  doc: Document,
  elements: Element[],
  transforms: string[],
): Element {
  const g = doc.createElementNS('http://www.w3.org/2000/svg', 'g');
  if (transforms.length > 0) {
    g.setAttribute('transform', transforms.join(' '));
  }
  for (const el of elements) g.appendChild(el.cloneNode(true));
  return g;
}

// ─── main export ──────────────────────────────────────────────

export function parseSVG(
  svgString: string,
  presetId: string = 'elegant',
): { svgContent: string; layers: Layer[] } {
  layerCounter = 0;

  const parser = new DOMParser();
  const doc = parser.parseFromString(svgString, 'image/svg+xml');
  const svg = doc.querySelector('svg');
  const errorNode = doc.querySelector('parsererror');
  if (errorNode || !svg) throw new Error('Invalid SVG file');

  // Ensure a viewBox for proper scaling
  if (!svg.getAttribute('viewBox')) {
    const w = parseFloat(svg.getAttribute('width') || '300') || 300;
    const h = parseFloat(svg.getAttribute('height') || '150') || 150;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  }
  svg.removeAttribute('width');
  svg.removeAttribute('height');
  svg.setAttribute('width', '100%');
  svg.setAttribute('height', '100%');
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');

  // ── Step 1: drill down to the meaningful split point ──

  const { children: meaningful, transforms } = findMeaningfulLevel(svg);

  // ── Step 2: decide how to layer ──

  type LayerSource = { elements: Element[]; suggestedType?: LayerType };
  const layerSources: LayerSource[] = [];

  if (meaningful.length === 0) {
    throw new Error('SVG has no visible content');
  }

  if (meaningful.length === 1) {
    // Single element – see if we can split *its* children
    const only = meaningful[0];
    const inner = getContentChildren(only);
    const innerGroups = inner.filter((c) => c.tagName.toLowerCase() === 'g');

    if (innerGroups.length >= 2) {
      // each sub-group → layer
      for (const g of innerGroups) layerSources.push({ elements: [g] });
      const leftover = inner.filter((c) => c.tagName.toLowerCase() !== 'g');
      if (leftover.length) layerSources.push({ elements: leftover });
    } else if (inner.length >= 2) {
      // try spatial split on the children
      const split = spatialSplit(inner);
      if (split) {
        const [a, b] = split;
        const bIsText = looksLikeText(b);
        const aIsText = looksLikeText(a) && !bIsText;
        layerSources.push({
          elements: a,
          suggestedType: aIsText ? 'text' : 'logomark',
        });
        layerSources.push({
          elements: b,
          suggestedType: bIsText ? 'text' : 'logomark',
        });
      } else {
        // no clear split – make every child its own layer
        for (const child of inner) layerSources.push({ elements: [child] });
      }
    } else {
      layerSources.push({ elements: [only] });
    }
  } else {
    // Multiple children at the meaningful level
    const groups = meaningful.filter((c) => c.tagName.toLowerCase() === 'g');
    const standalone = meaningful.filter(
      (c) => c.tagName.toLowerCase() !== 'g',
    );

    if (groups.length >= 2) {
      // each group → layer
      for (const g of groups) layerSources.push({ elements: [g] });
      if (standalone.length) layerSources.push({ elements: standalone });
    } else if (meaningful.length <= 8) {
      // reasonable count – each child is a layer
      for (const child of meaningful) layerSources.push({ elements: [child] });
    } else {
      // many flat elements – spatial split
      const split = spatialSplit(meaningful);
      if (split) {
        const [a, b] = split;
        const bIsText = looksLikeText(b);
        const aIsText = looksLikeText(a) && !bIsText;
        layerSources.push({
          elements: a,
          suggestedType: aIsText ? 'text' : 'logomark',
        });
        layerSources.push({
          elements: b,
          suggestedType: bIsText ? 'text' : 'logomark',
        });
      } else {
        // can't separate – each child is a layer (capped)
        for (const child of meaningful)
          layerSources.push({ elements: [child] });
      }
    }
  }

  // ── Step 3: remove old content & build fresh layer groups ──

  // Remove all content children from svg (preserve defs, style, etc.)
  for (const child of Array.from(svg.children)) {
    if (!STRUCTURAL_TAGS.has(child.tagName.toLowerCase())) {
      child.remove();
    }
  }
  // Also remove defs-like elements that are direct children of removed groups
  // (they were already preserved above if they're direct svg children)

  const layers: Layer[] = [];
  let logomarkIndex = 0;
  let textIndex = 0;

  for (const source of layerSources) {
    const id = generateId();

    let groupEl: Element;
    if (
      source.elements.length === 1 &&
      source.elements[0].tagName.toLowerCase() === 'g'
    ) {
      groupEl = source.elements[0].cloneNode(true) as Element;
      groupEl.setAttribute('data-layer-id', id);
    } else {
      groupEl = wrapInGroup(doc, source.elements, transforms);
      groupEl.setAttribute('data-layer-id', id);
    }

    addPathLengthAttributes(groupEl);
    svg.appendChild(groupEl);

    let type: LayerType;
    if (source.suggestedType) {
      type = source.suggestedType;
    } else if (source.elements.length === 1) {
      type = classifyElement(source.elements[0]);
    } else {
      type = isTextElement(groupEl) ? 'text' : 'logomark';
    }

    if (type === 'logomark') logomarkIndex++;
    if (type === 'text') textIndex++;

    const nameEl = source.elements.length === 1 ? source.elements[0] : groupEl;
    const nameIndex = type === 'text' ? textIndex : type === 'logomark' ? logomarkIndex : layers.length + 1;

    layers.push({
      id,
      name: generateLayerName(nameEl, type, nameIndex, layerSources.length),
      type,
      visible: true,
      animation: getDefaultAnimation(type),
    });
  }

  // ── Step 3b: smart reclassification ──
  // When we have exactly 2 "logomark" layers, the one with more paths is
  // likely outlined text. Reclassify it for better naming & default animation.
  if (layers.length >= 2) {
    const markLayers = layers.filter((l) => l.type === 'logomark');
    if (markLayers.length >= 2 && layers.every((l) => l.type === 'logomark')) {
      const withCounts = markLayers.map((l) => {
        const groupEl = svg.querySelector(`[data-layer-id="${l.id}"]`);
        const pathCount = groupEl
          ? groupEl.querySelectorAll('path').length
          : 0;
        return { layer: l, pathCount };
      });
      withCounts.sort((a, b) => b.pathCount - a.pathCount);
      // The one with the most paths → text
      const textCandidate = withCounts[0];
      if (textCandidate.pathCount > withCounts[withCounts.length - 1].pathCount) {
        textCandidate.layer.type = 'text';
        textCandidate.layer.name = 'Text';
        // rename the remaining one to "Logomark" if it had a generic name
        for (let i = 1; i < withCounts.length; i++) {
          if (/^(Element|Logomark)\s*\d*$/i.test(withCounts[i].layer.name)) {
            withCounts[i].layer.name = 'Logomark';
          }
        }
      }
    }
  }

  // ── Step 4: apply preset ──

  const preset = STYLE_PRESETS.find((p) => p.id === presetId);
  if (preset) {
    layers.forEach((layer) => {
      const cfg = preset.layers[layer.type];
      layer.animation = {
        type: cfg.type ?? 'fade-in',
        duration: cfg.duration ?? 1,
        delay: cfg.delay ?? 0,
        easing: cfg.easing ?? 'ease-out',
      };
    });
  }

  // Stagger delays automatically when many layers share the same delay
  if (layers.length > 2) {
    const baseDelay = 0;
    const stagger = Math.min(0.3, 3 / layers.length);
    layers.forEach((layer, i) => {
      layer.animation.delay = parseFloat((baseDelay + i * stagger).toFixed(2));
    });
  }

  const serializer = new XMLSerializer();
  return { svgContent: serializer.serializeToString(svg), layers };
}
