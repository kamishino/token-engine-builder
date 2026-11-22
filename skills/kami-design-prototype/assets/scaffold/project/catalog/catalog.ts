import { mountFoundationDemoSpecimens } from '../components/foundation-demo/foundation-demo.specimens.ts';

export interface ProjectView {
  destroy(): void;
}

/**
 * Compose the project catalog from each component's specimens file. Add a
 * component by importing its `mount<Name>Specimens` here, in catalog order.
 */
export function mountCatalog(root: HTMLElement): ProjectView {
  if (!root || typeof root.replaceChildren !== 'function') {
    throw new Error('mountCatalog requires an HTMLElement root (#project-catalog)');
  }
  const doc = root.ownerDocument ?? document;
  const sections = [...mountFoundationDemoSpecimens(doc)];
  root.replaceChildren(...sections);
  return {
    destroy() {
      for (const section of sections) section.remove();
    },
  };
}
