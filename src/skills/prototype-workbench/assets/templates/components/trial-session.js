// Reversible session-only trial state. No storage, backend, or filesystem writes.
export function createTrialSession({ root, frame = null, readBaseline, onChange = () => {}, pageUrl = '' , stylesheetPath = 'styles/tokens.css'} = {}) {
  if (!root) throw new Error('createTrialSession requires a root element');
  if (typeof readBaseline !== 'function') throw new Error('createTrialSession requires readBaseline');
  const baseline = readBaseline(); // Map snapshot once
  if (!(baseline instanceof Map)) throw new Error('readBaseline must return a Map');
  const groups = new Map(); // group -> {declarations:Map, settings}
  const priors = new Map(); // prop -> {value, priority} per root key
  const rootList = [{ el: root, key: 'root' }];
  function frameRoot() {
    try { return frame?.contentDocument?.querySelector('.sandbox') ?? null; } catch { return null; }
  }
  function ensureFrameRoot() {
    const fr = frameRoot();
    if (fr && !rootList.some((r) => r.el === fr)) rootList.push({ el: fr, key: 'frame' });
    return fr;
  }
  function combined() {
    const map = new Map();
    for (const { declarations } of groups.values()) for (const [k,v] of declarations) map.set(k,v);
    return map;
  }
  function recordPrior(el, prop, key) {
    const id = `${key}:${prop}`;
    if (priors.has(id)) return;
    priors.set(id, { value: el.style.getPropertyValue(prop), priority: el.style.getPropertyPriority(prop) });
  }
  function applyTo(el, key) {
    const map = combined();
    // remove props previously applied by session that are no longer in map
    for (const id of [...priors.keys()]) {
      if (!id.startsWith(`${key}:`)) continue;
      const prop = id.slice(key.length+1);
      if (!map.has(prop)) {
        const prior = priors.get(id);
        if (prior.value) el.style.setProperty(prop, prior.value, prior.priority || undefined);
        else el.style.removeProperty(prop);
        priors.delete(id);
      }
    }
    for (const [prop, value] of map) {
      recordPrior(el, prop, key);
      el.style.setProperty(prop, value, 'important');
    }
  }
  function applyAll() { ensureFrameRoot(); for (const {el,key} of rootList) applyTo(el,key); onChange(combined()); }
  function restoreAll() {
    for (const {el,key} of rootList) {
      for (const [id, prior] of [...priors.entries()]) {
        if (!id.startsWith(`${key}:`)) continue;
        const prop = id.slice(key.length+1);
        if (prior.value) el.style.setProperty(prop, prior.value, prior.priority || undefined);
        else el.style.removeProperty(prop);
      }
    }
    priors.clear();
  }
  return {
    set(group, declarations, settings = {}) {
      const map = declarations instanceof Map ? new Map(declarations) : new Map(Object.entries(declarations));
      groups.set(group, { declarations: map, settings });
      applyAll();
    },
    clear(group) { groups.delete(group); applyAll(); },
    clearAll() { groups.clear(); restoreAll(); onChange(new Map()); },
    syncPreview() { ensureFrameRoot(); applyAll(); },
    overrides() { return combined(); },
    baseline() { return new Map(baseline); },
    groups() { return new Map([...groups].map(([k,v]) => [k, { declarations: new Map(v.declarations), settings: {...v.settings} }])); },
    revisionBrief() {
      const entries = [...combined().entries()].sort(([a],[b]) => a.localeCompare(b));
      if (!entries.length) return '';
      const lines = ['# Proposal — applied in session, not saved', '', `- Stylesheet: ${stylesheetPath}`, `- Page: ${pageUrl || 'sandbox'}`, ''];
      for (const [group, {settings}] of groups) lines.push(`## ${group}`, '', 'Settings:', settings && Object.keys(settings).length ? JSON.stringify(settings,null,2) : '{}', '');
      lines.push('## Applied changes', '', '| Property | Before | Proposed |', '| --- | --- | --- |');
      for (const [prop, value] of entries) lines.push(`| ${prop} | ${baseline.has(prop) ? baseline.get(prop) : 'not declared'} | ${value} |`);
      lines.push('', '## Ready-to-apply .sandbox block', '', '```css', '.sandbox {');
      for (const [prop, value] of entries) lines.push(`  ${prop}: ${value};`);
      lines.push('}', '```', '', 'Verify these declarations against the source file before persisting. This brief is a proposal for the coding agent, not design approval.');
      return lines.join('\n');
    },
  };
}
