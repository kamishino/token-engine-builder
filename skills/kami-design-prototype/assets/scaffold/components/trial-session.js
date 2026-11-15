// Reversible session-only trial state. No storage, backend, or filesystem writes.
// Patches are canonical DTCG { path, $type, $value } within the sandbox namespace;
// CSS overrides are derived via the token model. Prior inline values are owned
// per element in a WeakMap; only the current frame root is retained.
export function createTrialSession({ root, frame = null, model, onChange = () => {} } = {}) {
  if (!root) throw new Error('createTrialSession requires a root element');
  if (!model || typeof model.toCss !== 'function')
    throw new Error('createTrialSession requires a token model with toCss');
  const groups = new Map(); // group -> { patches: TokenPatch[], settings }
  const priors = new WeakMap(); // Element -> Map<prop, { value, priority }>
  let currentFrameRoot = null;
  // Snapshot authored $values at creation so a stale before-value is detectable.
  const baseline = new Map();
  function cssNameFor(path) {
    if (typeof model.entryForPath === 'function') {
      const entry = model.entryForPath(path);
      if (entry) return entry.cssName;
    }
    return `--sandbox-${path.replaceAll('.', '-')}`;
  }
  let baselineSeeded = false;
  function ensureBaseline(paths) {
    if (baselineSeeded) return;
    baselineSeeded = true;
    for (const path of paths) {
      const entry = typeof model.token === 'function' ? model.token(cssNameFor(path)) : null;
      if (entry) baseline.set(path, JSON.stringify(entry.$value));
    }
  }
  function combinedPatches() {
    const byPath = new Map();
    for (const { patches } of groups.values()) {
      for (const patch of patches ?? []) byPath.set(patch.path, patch);
    }
    return [...byPath.values()].sort((a, b) => a.path.localeCompare(b.path));
  }
  function combinedCss() {
    return model.toCss(combinedPatches());
  }
  function frameRoot() {
    try {
      return frame?.contentDocument?.querySelector('.sandbox') ?? null;
    } catch {
      return null;
    }
  }
  function targets() {
    const found = frameRoot();
    if (found && found !== currentFrameRoot) currentFrameRoot = found;
    else if (!found) currentFrameRoot = null;
    return currentFrameRoot ? [root, currentFrameRoot] : [root];
  }
  function priorsFor(el) {
    let map = priors.get(el);
    if (!map) {
      map = new Map();
      priors.set(el, map);
    }
    return map;
  }
  function applyTo(el, map) {
    const owned = priorsFor(el);
    for (const prop of [...owned.keys()]) {
      if (!map.has(prop)) {
        const prior = owned.get(prop);
        if (prior.value) el.style.setProperty(prop, prior.value, prior.priority || undefined);
        else el.style.removeProperty(prop);
        owned.delete(prop);
      }
    }
    for (const [prop, value] of map) {
      if (!owned.has(prop)) {
        owned.set(prop, {
          value: el.style.getPropertyValue(prop),
          priority: el.style.getPropertyPriority(prop),
        });
      }
      el.style.setProperty(prop, value, 'important');
    }
  }
  function applyAll(notify = true) {
    const map = combinedCss();
    for (const el of targets()) applyTo(el, map);
    if (notify) onChange(map);
  }
  function restoreAll() {
    for (const el of targets()) {
      const owned = priors.get(el);
      if (!owned) continue;
      for (const [prop, prior] of owned) {
        if (prior.value) el.style.setProperty(prop, prior.value, prior.priority || undefined);
        else el.style.removeProperty(prop);
      }
      owned.clear();
    }
  }
  return {
    set(group, patches, settings = {}) {
      const list = [...(patches ?? [])];
      ensureBaseline(list.map((p) => p.path));
      groups.set(group, { patches: list, settings });
      applyAll();
    },
    clear(group) {
      groups.delete(group);
      applyAll();
    },
    clearAll() {
      groups.clear();
      restoreAll();
      onChange(new Map());
    },
    syncPreview() {
      applyAll(false);
    },
    patches() {
      return combinedPatches();
    },
    overrides() {
      return combinedCss();
    },
    groupCount() {
      return groups.size;
    },
    revisionBrief() {
      const patches = combinedPatches();
      if (!patches.length) return '';
      ensureBaseline(patches.map((p) => p.path));
      const lines = [
        '# Proposal — applied in session, not saved',
        '',
        'DTCG revision brief. CSS names are derived identifiers, not the source to patch.',
        '',
      ];
      for (const patch of patches) {
        const cssName = cssNameFor(patch.path);
        const entry = typeof model.token === 'function' ? model.token(cssName) : null;
        const source = entry?.source ?? 'tokens/sandbox (unknown source)';
        const before = baseline.has(patch.path)
          ? baseline.get(patch.path)
          : JSON.stringify(entry?.$value ?? null);
        const current = entry ? JSON.stringify(entry.$value) : null;
        const stale = current !== null && before !== current;
        lines.push(`## ${patch.path}`, '');
        lines.push(`- Source: ${source}`);
        lines.push(`- CSS identifier (derived): ${cssName}`);
        lines.push(`- $type: ${patch.$type}`);
        lines.push(`- Before: ${before}`);
        lines.push(`- Proposed: ${JSON.stringify(patch.$value)}`);
        if (stale)
          lines.push(
            '- CONFLICT: authored before-value changed since session start; resolve before persisting.',
          );
        lines.push('');
      }
      const settingsEntries = [...groups.entries()];
      lines.push('## Trial settings', '');
      for (const [group, { settings }] of settingsEntries) {
        lines.push(
          `- ${group}: ${settings && Object.keys(settings).length ? JSON.stringify(settings) : '{}'}`,
        );
      }
      lines.push(
        '',
        'Verify each before-value against the named source file before persisting. A brief is a proposal for the coding agent, not design approval or an accessibility guarantee.',
      );
      return lines.join('\n');
    },
  };
}
