import { fontTrials as projectFontTrials } from 'virtual:workbench-project';

const DEFAULT_FONT_TRIALS = [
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

// src/project/workbench.json may replace the pairings; the defaults apply otherwise.
export const FONT_TRIALS = projectFontTrials ?? DEFAULT_FONT_TRIALS;

export function getFontTrial(id) {
  return FONT_TRIALS.find((trial) => trial.id === id) ?? null;
}
