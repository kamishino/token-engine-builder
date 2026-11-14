import 'virtual:workbench-tokens.css';
import '../styles/main.css';
import tokenMetadata from 'virtual:workbench-tokens';
import { createTokenModel } from './token-model.js';
import { createTrialSession } from './trial-session.js';
import { mountInspector } from './inspector.js';
import { mountTrials } from './trials.js';
import { mountPreviewControls } from './preview-controls.js';
import { mountNavigation } from './navigation.js';
import { mountWorkbench } from './workbench.js';
import { mountPreview } from './preview.js';
import * as project from './project.js';

const view = document.documentElement.dataset.workbenchView;
if (view !== 'catalog' && view !== 'preview') {
  throw new Error(`Workbench initialization failed: html requires data-workbench-view="catalog" or "preview" (found ${view ?? 'none'})`);
}

const matches = (query) => window.matchMedia(query).matches;
const sandboxModel = createTokenModel(tokenMetadata.namespaces.sandbox, { matches, query: '(width <= 767px)' });

if (view === 'catalog') {
  const root = document.querySelector('#design-system');
  const frame = document.querySelector('#preview-frame');
  const dialog = document.querySelector('#trial-dialog');
  if (!root || !frame || !dialog) {
    throw new Error('Workbench initialization failed: catalog requires #design-system, #preview-frame and #trial-dialog');
  }
  let inspector;
  let trials;
  const session = createTrialSession({
    root,
    frame,
    model: sandboxModel,
    onChange: () => {
      inspector?.refresh();
      trials?.refreshStatus();
    },
  });
  const navigation = mountNavigation({ document });
  const previewControls = mountPreviewControls({ frame, model: sandboxModel, session });
  trials = mountTrials({ root, dialog, model: sandboxModel, session });
  inspector = mountInspector({ root, model: sandboxModel, session, copy: trials.copy });
  mountWorkbench({ document, project, inspector, trials, previewControls, navigation });
} else {
  mountPreview({ document, project });
}
