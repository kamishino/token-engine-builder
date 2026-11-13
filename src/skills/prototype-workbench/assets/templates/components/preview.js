import { renderPreview } from './demo.js';
import { applyFontTrial } from './font-trials.js';

const root = document.querySelector('#preview-root');
renderPreview(root);
const trial = new URLSearchParams(location.search).get('font-trial');
if (trial) applyFontTrial(root, trial);
