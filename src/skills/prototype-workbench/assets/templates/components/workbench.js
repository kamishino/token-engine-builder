// Catalog composition: validates required roots, mounts the project catalog,
// then runs the initial inspector/trial refreshes. No import-time DOM mutation.
export function mountWorkbench({ document: doc, project, inspector, trials, previewControls, navigation } = {}) {
  if (!doc) throw new Error('mountWorkbench requires a document');
  const root = doc.querySelector('#design-system');
  if (!root) throw new Error('mountWorkbench: missing required root #design-system');
  if (!project || typeof project.mountCatalog !== 'function') throw new Error('mountWorkbench requires a project adapter with mountCatalog');
  project.mountCatalog(doc);
  inspector?.refresh();
  trials?.refreshStatus();
  return {
    destroy() {
      navigation?.destroy();
      previewControls?.destroy();
      trials?.destroy();
      inspector?.destroy();
    },
  };
}
