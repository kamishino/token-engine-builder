import { mountFoundations } from './foundations.js';
import { mountInspector } from './inspector.js';
import { mountNavigation } from './navigation.js';
import { mountPreviewControls } from './preview-controls.js';
import { createTrialSession } from './trial-session.js';
import { mountTrials } from './trials.js';
import { mountWebsiteOverview } from './website.js';

// Catalog composition: single owner. Order: validate roots; foundations;
// project mount into #project-catalog; website overview; session with onChange
// callbacks; navigation; preview controls; trials; inspector; initial refresh.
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

  let overview = null;
  if (project.website) {
    const frameReady = () => {
      try {
        return Boolean(frame.contentDocument?.querySelector('#preview-root'));
      } catch {
        return false;
      }
    };
    overview = mountWebsiteOverview({
      root: projectRoot,
      website: project.website,
      openPage: ({ id, params }) => {
        const query = params ? new URLSearchParams(params).toString() : '';
        const base = (frame.getAttribute('src') ?? './preview.html').split('#')[0];
        const hash = `#/${id}${query ? `?${query}` : ''}`;
        if (frameReady()) frame.contentDocument.defaultView.location.hash = hash;
        else frame.src = `${base}${hash}`;
        if (doc.location.hash !== '#preview') doc.location.hash = 'preview';
      },
    });
    // Direct-child catalog section, discovered by the existing project navigation.
    projectRoot.prepend(overview.section);
  }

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
  const navigation = mountNavigation({
    document: doc,
    onDesignVisible: () => inspector?.refresh(),
  });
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
      overview?.destroy();
      projectMount?.destroy?.();
      foundations.destroy();
    },
  };
}
