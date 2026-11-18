import 'virtual:workbench-tokens.css';
import '../styles/main.css';
import '../ui/vendor/basecoat-1.1.0/basecoat.min.js';
import '../ui/vendor/basecoat-1.1.0/sidebar.min.js';
import tokenMetadata from 'virtual:workbench-tokens';
import { mountPreview } from './preview.js';
import * as project from '../project/index.ts';
import { createTokenModel } from './token-model.js';
import { mountWorkbench } from './workbench.js';

// Basecoat registers Sidebar/Tabs controllers on import and initializes them
// on DOMContentLoaded. Initialize the fully parsed document explicitly as well;
// both paths are idempotent.
if (window.basecoat && typeof window.basecoat.initAll === 'function') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => window.basecoat.initAll());
  } else {
    window.basecoat.initAll();
  }
}

const view = document.documentElement.dataset.workbenchView;
if (view !== 'catalog' && view !== 'preview') {
  throw new Error(
    `Workbench initialization failed: html requires data-workbench-view="catalog" or "preview" (found ${view ?? 'none'})`,
  );
}

const matches = (query) => window.matchMedia(query).matches;
const sandboxModel = createTokenModel(tokenMetadata.namespaces.sandbox, {
  matches,
  query: '(width <= 767px)',
});

if (view === 'catalog') {
  mountWorkbench({ document, project, model: sandboxModel });
} else {
  mountPreview({ document, project });
}
