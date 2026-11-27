import { INITIAL_CUSTOMIZATION, PRESET_THEMES } from '../data/colors';

const HEX_RE = /^[0-9a-fA-F]{6}$/;

function normalizeHex(raw, fallback) {
  if (!raw) return fallback;
  const cleaned = raw.replace(/^#/, '').trim();
  if (!HEX_RE.test(cleaned)) return fallback;
  return `#${cleaned.toUpperCase()}`;
}

/**
 * Parses URL search parameters into a customization object if any build params exist.
 * Returns { customization, isShared, presetId } or null if no build params are present.
 */
export function parseBuildFromUrl(search = typeof window !== 'undefined' ? window.location.search : '') {
  if (!search) return null;
  const params = new URLSearchParams(search);

  const presetParam = params.get('preset');
  if (presetParam) {
    const matched = PRESET_THEMES.find((p) => p.id === presetParam);
    if (matched) {
      return {
        customization: { ...matched.colors },
        isShared: params.get('shared') === '1',
        presetId: matched.id,
      };
    }
  }

  const hasColorParam =
    params.has('upper') ||
    params.has('sole') ||
    params.has('laces') ||
    params.has('heel') ||
    params.has('logo');

  if (!hasColorParam) return null;

  const laces = normalizeHex(params.get('laces'), INITIAL_CUSTOMIZATION.laces);
  const heel = normalizeHex(params.get('heel'), INITIAL_CUSTOMIZATION.heel);

  return {
    customization: {
      mesh: normalizeHex(params.get('upper'), INITIAL_CUSTOMIZATION.mesh),
      sole: normalizeHex(params.get('sole'), INITIAL_CUSTOMIZATION.sole),
      laces,
      heel,
      stripes: normalizeHex(params.get('logo'), INITIAL_CUSTOMIZATION.stripes),
      caps: laces,
      inner: heel,
    },
    isShared: true,
    presetId: 'custom',
  };
}

/**
 * Generates a shareable URL encoding the current 5-zone customization state.
 */
export function buildShareUrl(customization, activePresetId) {
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = 'customizer';

  const strip = (hex) => (hex || '#FFFFFF').replace('#', '').toUpperCase();
  url.searchParams.set('upper', strip(customization.mesh));
  url.searchParams.set('sole', strip(customization.sole));
  url.searchParams.set('laces', strip(customization.laces));
  url.searchParams.set('heel', strip(customization.heel));
  url.searchParams.set('logo', strip(customization.stripes));
  if (activePresetId && activePresetId !== 'custom') {
    url.searchParams.set('preset', activePresetId);
  }
  url.searchParams.set('shared', '1');
  return url.toString();
}

