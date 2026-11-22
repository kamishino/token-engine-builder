import type { ProjectView } from './catalog/catalog.ts';
import { renderSamplePreview } from './components/sample-library/sample-specimens.ts';

export { mountCatalog } from './catalog/catalog.ts';

export function renderPreview(root: HTMLElement): ProjectView {
  if (!root || typeof root.replaceChildren !== 'function') {
    throw new Error('renderPreview requires an HTMLElement root (#preview-root)');
  }
  root.replaceChildren();
  renderSamplePreview(root);
  return {
    destroy() {
      root.replaceChildren();
    },
  };
}
