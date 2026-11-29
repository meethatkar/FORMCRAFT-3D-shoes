import { COLOR_REGIONS, INITIAL_CUSTOMIZATION, PRESET_THEMES } from '../data/colors';

const HEX_RE = /^[0-9a-fA-F]{6}$/;
const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // 32 unambiguous chars
const SALTS = [6, 22, 0, 7, 17]; // Produces friendly IDs like FR-8X29K
const REGION_KEYS = ['mesh', 'sole', 'laces', 'heel', 'stripes'];
const STORAGE_KEY = 'formcraft_saved_designs_v1';

function normalizeHex(raw, fallback) {
  if (!raw) return fallback;
  const cleaned = raw.replace(/^#/, '').trim();
  if (!HEX_RE.test(cleaned)) return fallback;
  return `#${cleaned.toUpperCase()}`;
}

/**
 * Deterministically encodes a 5-zone customization into a persistent Design ID (e.g. FR-8X29K).
 */
export function getDesignId(customization) {
  if (!customization) return 'FR-8X29K';
  const chars = REGION_KEYS.map((key, pos) => {
    const region = COLOR_REGIONS.find((r) => r.id === key);
    const hex = (customization[key] || INITIAL_CUSTOMIZATION[key]).toLowerCase();
    const idx = region ? region.colors.findIndex((c) => c.hex.toLowerCase() === hex) : 0;
    const safeIdx = idx >= 0 ? idx : 0;
    return ALPHABET[(safeIdx + SALTS[pos]) % ALPHABET.length];
  });
  return `FR-${chars.join('')}`;
}

/**
 * Decodes a Design ID (e.g. FR-8X29K) back into a 5-zone customization object.
 */
export function decodeDesignId(designId) {
  if (!designId) return null;
  const match = /^FR-([2-9A-HJ-NP-Z]{5})$/i.exec(designId.trim());
  if (!match) return null;

  const code = match[1].toUpperCase();
  const result = { ...INITIAL_CUSTOMIZATION };

  for (let pos = 0; pos < REGION_KEYS.length; pos++) {
    const charIdx = ALPHABET.indexOf(code[pos]);
    if (charIdx < 0) return null;
    const region = COLOR_REGIONS.find((r) => r.id === REGION_KEYS[pos]);
    const colorIdx = (charIdx - SALTS[pos] + ALPHABET.length) % ALPHABET.length;
    if (!region || colorIdx >= region.colors.length) return null;
    result[REGION_KEYS[pos]] = region.colors[colorIdx].hex;
  }

  result.caps = result.laces;
  result.inner = result.heel;
  return result;
}

/**
 * Saves a build against its Design ID in localStorage for instant local recall.
 */
export function saveDesignLocally(customization) {
  const id = getDesignId(customization);
  if (typeof window === 'undefined') return id;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const store = raw ? JSON.parse(raw) : {};
    store[id] = {
      id,
      customization,
      updatedAt: Date.now(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors
  }
  return id;
}

function loadDesignLocally(designId) {
  if (typeof window === 'undefined' || !designId) return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const store = JSON.parse(raw);
    return store[designId.toUpperCase()]?.customization || null;
  } catch {
    return null;
  }
}

/**
 * Parses URL path (/design/FR-XXXXX) or search params (?design=FR-XXXXX or ?upper=...)
 * into a customization object so shared links reconstruct the exact sneaker.
 */
export function parseBuildFromUrl(
  search = typeof window !== 'undefined' ? window.location.search : '',
  pathname = typeof window !== 'undefined' ? window.location.pathname : ''
) {
  // 1. Check /design/FR-XXXXX path
  const pathMatch = /\/design\/(FR-[2-9A-HJ-NP-Z]{5})/i.exec(pathname || '');
  if (pathMatch) {
    const id = pathMatch[1].toUpperCase();
    const decoded = loadDesignLocally(id) || decodeDesignId(id);
    if (decoded) {
      return {
        customization: decoded,
        designId: id,
        isShared: true,
        presetId: 'custom',
      };
    }
  }

  if (!search) return null;
  const params = new URLSearchParams(search);

  // 2. Check ?design=FR-XXXXX query param
  const designParam = params.get('design');
  if (designParam) {
    const id = designParam.trim().toUpperCase();
    const decoded = loadDesignLocally(id) || decodeDesignId(id);
    if (decoded) {
      return {
        customization: decoded,
        designId: id,
        isShared: true,
        presetId: params.get('preset') || 'custom',
      };
    }
  }

  // 3. Check ?preset=...
  const presetParam = params.get('preset');
  if (presetParam) {
    const matched = PRESET_THEMES.find((p) => p.id === presetParam);
    if (matched) {
      return {
        customization: { ...matched.colors },
        designId: getDesignId(matched.colors),
        isShared: params.get('shared') === '1',
        presetId: matched.id,
      };
    }
  }

  // 4. Fallback: explicit hex params
  const hasColorParam =
    params.has('upper') ||
    params.has('sole') ||
    params.has('laces') ||
    params.has('heel') ||
    params.has('logo');

  if (!hasColorParam) return null;

  const laces = normalizeHex(params.get('laces'), INITIAL_CUSTOMIZATION.laces);
  const heel = normalizeHex(params.get('heel'), INITIAL_CUSTOMIZATION.heel);
  const customization = {
    mesh: normalizeHex(params.get('upper'), INITIAL_CUSTOMIZATION.mesh),
    sole: normalizeHex(params.get('sole'), INITIAL_CUSTOMIZATION.sole),
    laces,
    heel,
    stripes: normalizeHex(params.get('logo'), INITIAL_CUSTOMIZATION.stripes),
    caps: laces,
    inner: heel,
  };

  return {
    customization,
    designId: getDesignId(customization),
    isShared: true,
    presetId: 'custom',
  };
}

/**
 * Generates a persistent shareable URL encoding the Design ID + fallback params.
 */
export function buildShareUrl(customization, activePresetId) {
  const designId = saveDesignLocally(customization);
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.origin);
  url.pathname = `/design/${designId}`;
  if (activePresetId && activePresetId !== 'custom') {
    url.searchParams.set('preset', activePresetId);
  }
  url.hash = 'customizer';
  return url.toString();
}
