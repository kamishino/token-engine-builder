import { mountFoundations } from './foundations.js';
import { mountInspector } from './inspector.js';
import { mountNavigation } from './navigation.js';
import { mountPreviewControls } from './preview-controls.js';
import { createTrialSession } from './trial-session.js';
import { mountTrials } from './trials.js';
import { mountWebsiteOverview } from './website.js';

const PROJECT_SOURCE_PREFIX = 'src/project/';

/**
 * Workspace-relative project path from authored metadata, or null when the
 * value is absent or malformed. Nothing here reads the filesystem, so the
 * disclosure names a file without claiming it exists.
 */
function readProjectSource(raw) {
  if (typeof raw !== 'string') return null;
  const value = raw.trim();
  if (!value.startsWith(PROJECT_SOURCE_PREFIX)) return null;
  for (const char of value) {
    const code = char.charCodeAt(0);
    if (code < 0x20 || code === 0x7f) return null;
    if ('\\:?#'.includes(char)) return null;
  }
  const segments = value.slice(PROJECT_SOURCE_PREFIX.length).split('/');
  if (segments.some((segment) => segment === '' || segment === '.' || segment === '..')) return null;
  return value;
}

/**
 * Reveal the project file that owns each catalog section, from that section's
 * `data-project-source`. Sections without valid metadata are left untouched;
 * shell foundations, website coverage and Preview content never call this.
 */
function mountProjectSource(projectRoot) {
  const doc = projectRoot.ownerDocument;
  for (const section of projectRoot.children) {
    if (section.tagName !== 'SECTION' || !section.hasAttribute('data-catalog-section')) continue;
    const path = readProjectSource(section.getAttribute('data-project-source'));
    if (!path) continue;
    const headingId = section.getAttribute('aria-labelledby');
    const heading = headingId ? doc.getElementById(headingId) : null;
    if (!heading || !section.contains(heading)) continue;
    const details = doc.createElement('details');
    details.className = 'project-source';
    const summary = doc.createElement('summary');
    summary.textContent = 'Project source';
    const code = doc.createElement('code');
    code.className = 'technical-chip';
    code.textContent = path;
    details.append(summary, code);
    heading.after(details);
  }
}

// Catalog composition: single owner. Order: validate roots; foundations;
// project mount into #project-catalog; project source pointers; website
// overview; session with onChange callbacks; navigation; preview controls;
// trials; inspector; initial refresh.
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
  mountProjectSource(projectRoot);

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
