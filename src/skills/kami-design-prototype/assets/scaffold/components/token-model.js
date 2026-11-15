// Browser token model: CSS-name <-> DTCG-path lookup over build-generated metadata.
// Metadata shape (from virtual:workbench-tokens): { sources, entries, overrides }
// Entry: { path, cssName, $type, $value, cssValue, source }
// Overrides are flat entries gated by the namespace media query (options.query).
function normalizeOverrides(overrides, fallbackQuery = null) {
  if (!overrides) return [];
  if (Array.isArray(overrides)) {
    if (
      overrides.every(
        (item) =>
          item &&
          typeof item === 'object' &&
          !('query' in item) &&
          !('media' in item) &&
          !('entries' in item),
      )
    ) {
      return [{ query: fallbackQuery, entries: overrides }];
    }
    return overrides.map((item) => {
      if (item && typeof item === 'object' && (item.query || item.media)) {
        return { query: item.query ?? item.media, entries: item.entries ?? [] };
      }
      return { query: fallbackQuery, entries: [item] };
    });
  }
  if (typeof overrides === 'object') {
    return Object.entries(overrides).map(([query, entries]) => ({
      query,
      entries: Array.isArray(entries) ? entries : [entries],
    }));
  }
  return [];
}

function serializeValue(value, $type, resolveAlias) {
  if (typeof value === 'string') {
    const alias = /^\{([^}]+)\}$/.exec(value.trim());
    if (alias) return `var(${resolveAlias(alias[1])})`;
    return value;
  }
  if (typeof value === 'number') return String(value);
  if (Array.isArray(value)) {
    if ($type === 'fontFamily') {
      return value.map((part) => (/\s/.test(part) ? `'${part}'` : part)).join(', ');
    }
    if ($type === 'cubicBezier') return `cubic-bezier(${value.join(', ')})`;
    return value.join(', ');
  }
  if (value && typeof value === 'object') {
    if ('colorSpace' in value && 'components' in value) {
      const [a, b, c] = value.components;
      if (value.colorSpace === 'oklch') {
        const alpha =
          value.alpha !== undefined && value.alpha !== 1
            ? ` / ${Number((value.alpha * 100).toFixed(2))}%`
            : '';
        return `oklch(${Number((a * 100).toFixed(4))}% ${b} ${c}deg${alpha})`;
      }
      const to255 = (n) => Math.round(Math.min(1, Math.max(0, n)) * 255);
      const [r, g, bl] = [to255(a), to255(b), to255(c)];
      if (value.alpha !== undefined && value.alpha !== 1)
        return `rgba(${r}, ${g}, ${bl}, ${value.alpha})`;
      return `#${[r, g, bl].map((n) => n.toString(16).padStart(2, '0')).join('')}`;
    }
    if ('value' in value && 'unit' in value) {
      return value.value === 0 ? '0' : `${value.value}${value.unit}`;
    }
  }
  return String(value);
}

export function createTokenModel(namespaceMetadata, { matches = () => false, query = null } = {}) {
  if (!namespaceMetadata || !Array.isArray(namespaceMetadata.entries)) {
    throw new Error('createTokenModel requires namespace metadata with an entries array');
  }
  const baseEntries = [...namespaceMetadata.entries];
  const overrideBlocks = normalizeOverrides(namespaceMetadata.overrides, query);
  const byCssName = new Map();
  const byPath = new Map();
  for (const entry of baseEntries) {
    byCssName.set(entry.cssName, entry);
    byPath.set(entry.path, entry);
  }
  function activeEntries() {
    const map = new Map(baseEntries.map((entry) => [entry.cssName, entry]));
    for (const block of overrideBlocks) {
      if (!block.query || matches(block.query)) {
        for (const entry of block.entries ?? []) map.set(entry.cssName, entry);
      }
    }
    return map;
  }
  function cssNameForPath(path) {
    const entry = byPath.get(path);
    if (!entry) throw new Error(`Unknown token path: ${path}`);
    return entry.cssName;
  }
  return {
    definitions() {
      const result = new Map();
      for (const entry of activeEntries().values()) result.set(entry.cssName, entry.cssValue);
      return result;
    },
    token(cssName) {
      return activeEntries().get(cssName) ?? byCssName.get(cssName) ?? null;
    },
    entryForPath(path) {
      return byPath.get(path) ?? null;
    },
    toCss(patches) {
      const result = new Map();
      for (const patch of patches ?? []) {
        const cssName = cssNameForPath(patch.path);
        result.set(cssName, serializeValue(patch.$value, patch.$type, cssNameForPath));
      }
      return result;
    },
  };
}
