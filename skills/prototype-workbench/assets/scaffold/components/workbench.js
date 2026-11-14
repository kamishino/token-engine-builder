import { mountFoundations } from './foundations.js';
import { mountNavigation } from './navigation.js';
import { mountPreviewControls } from './preview-controls.js';
import { createTrialSession } from './trial-session.js';
import { mountTrials } from './trials.js';
import { mountInspector } from './inspector.js';

// Catalog composition: single owner. Order: validate roots; foundations;
// project mount into #project-catalog; session with onChange callbacks;
// navigation; preview controls; trials; inspector; initial refresh.
export function mountWorkbench({ document: doc, project, model } = {}) {
  if (!doc) throw new Error('mountWorkbench requires a document');
  if (!project || typeof project.mountCatalog !== 'function') {
    throw new Error('mountWorkbench requires a project adapter with mountCatalog');
  }
  if (!model) throw new Error('mountWorkbench requires a token model');
  const root = doc.querySelector('#design-system');
  if (!root) throw new Error('mountWorkbench: missing required root #design-system');
  const projectRoot = doc.querySelector('#project-catalog');
  if (!projectRoot) throw new Error('mountWorkbench: missing required root #project-catalog');
  const frame = doc.querySelector('#preview-frame');
  if (!frame) throw new Error('mountWorkbench: missing required root #preview-frame');
  const dialog = doc.querySelector('#trial-dialog');
  if (!dialog) throw new Error('mountWorkbench: missing required root #trial-dialog');

  const foundations = mountFoundations(doc);
  const projectMount = project.mountCatalog(projectRoot);
  let inspector;
  let trials;
  const session = createTrialSession({
    root,
    frame,
    model,
    onChange: () => {
      inspector?.refresh();
      trials?.refreshStatus();
    },
  });
  const navigation = mountNavigation({ document: doc, onDesignVisible: () => inspector?.refresh() });
  const previewControls = mountPreviewControls({ frame, model, session });
  trials = mountTrials({ root, dialog, model, session });
  inspector = mountInspector({ root, model, session, copy: trials.copy });

  inspector.refresh();
  trials.refreshStatus();

  return {
    destroy() {
      navigation.destroy();
      previewControls.destroy();
      trials.destroy();
      inspector.destroy();
      projectMount?.destroy?.();
      foundations.destroy();
    },
  };
}
