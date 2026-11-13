export const FONT_TRIALS = [
  {
    id: 'manrope-manrope',
    name: 'Manrope / Manrope',
    headline: 700,
    display: "'Manrope', sans-serif",
    body: "'Manrope', sans-serif",
    recommended: true,
    note: 'Geometric sans candidate closest to the current verified site face.',
  },
  {
    id: 'manrope-fira',
    name: 'Manrope / Fira Sans',
    headline: 700,
    display: "'Manrope', sans-serif",
    body: "'Fira Sans', sans-serif",
    recommended: false,
    note: 'Geometric headlines with a more conventional text voice.',
  },
  {
    id: 'noto-noto',
    name: 'Noto Sans / Noto Sans',
    headline: 700,
    display: "'Noto Sans', sans-serif",
    body: "'Noto Sans', sans-serif",
    recommended: false,
    note: 'Humanist sans with broad language coverage.',
  },
];

const DISPLAY_VAR = '--sandbox-semantic-font-display';
const BODY_VAR = '--sandbox-semantic-font-body';
const WEIGHT_VAR = '--sandbox-semantic-weight-semibold';

export function getFontTrial(id) {
  return FONT_TRIALS.find((trial) => trial.id === id) ?? null;
}

export function applyFontTrial(root, pairingId) {
  const trial = getFontTrial(pairingId);
  if (!root || !trial) return false;
  if (!Object.hasOwn(root, '_trialDefaults')) {
    root._trialDefaults = {
      display: root.style.getPropertyValue(DISPLAY_VAR),
      body: root.style.getPropertyValue(BODY_VAR),
      weight: root.style.getPropertyValue(WEIGHT_VAR),
      priority: root.style.getPropertyPriority(DISPLAY_VAR),
      bodyPriority: root.style.getPropertyPriority(BODY_VAR),
      weightPriority: root.style.getPropertyPriority(WEIGHT_VAR),
    };
  }
  root.style.setProperty(DISPLAY_VAR, trial.display, 'important');
  root.style.setProperty(BODY_VAR, trial.body, 'important');
  root.style.setProperty(WEIGHT_VAR, String(trial.headline), 'important');
  return true;
}

export function clearFontTrial(root) {
  if (!root || !Object.hasOwn(root, '_trialDefaults')) return false;
  const defaults = root._trialDefaults;
  const restore = (name, value, priority) => {
    if (value) root.style.setProperty(name, value, priority || undefined);
    else root.style.removeProperty(name);
  };
  restore(DISPLAY_VAR, defaults.display, defaults.priority);
  restore(BODY_VAR, defaults.body, defaults.bodyPriority);
  restore(WEIGHT_VAR, defaults.weight, defaults.weightPriority);
  delete root._trialDefaults;
  return true;
}
