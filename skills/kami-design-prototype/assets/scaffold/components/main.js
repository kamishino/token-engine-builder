import 'virtual:workbench-tokens.css';
import '../styles/main.css';
import tokenMetadata from 'virtual:workbench-tokens';
import { mountPreview } from './preview.js';
import * as project from './project.js';
import { createTokenModel } from './token-model.js';
import { mountWorkbench } from './workbench.js';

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
