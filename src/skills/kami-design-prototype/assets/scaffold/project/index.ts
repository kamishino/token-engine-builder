import type { ProjectView } from './catalog/catalog.ts';
import { createFoundationDemo } from './components/foundation-demo/foundation-demo.ts';

// The shell imports exactly these exports. The catalog is composed in
// catalog/catalog.ts from the specimens file beside each component.
export { mountCatalog } from './catalog/catalog.ts';
export type { ProjectView } from './catalog/catalog.ts';

export function renderPreview(root: HTMLElement): ProjectView {
  if (!root || typeof root.replaceChildren !== 'function') {
    throw new Error('renderPreview requires an HTMLElement root (#preview-root)');
  }
  const main = createFoundationDemo(root.ownerDocument ?? document, 'preview');
  root.replaceChildren(main);
  return {
    destroy() {
      main.remove();
    },
  };
}
