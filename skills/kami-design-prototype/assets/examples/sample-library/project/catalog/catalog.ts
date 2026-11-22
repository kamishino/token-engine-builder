import { mountSampleLibrarySpecimens } from '../components/sample-library/sample-library.specimens.ts';

export interface ProjectView {
  destroy(): void;
}

/** Compose the project catalog from the specimens file beside each component. */
export function mountCatalog(root: HTMLElement): ProjectView {
  if (!root || typeof root.replaceChildren !== 'function') {
    throw new Error('mountCatalog requires an HTMLElement root (#project-catalog)');
  }
  const doc = root.ownerDocument ?? document;
  const sections = mountSampleLibrarySpecimens(doc);
  root.replaceChildren(...sections);
  return {
    destroy() {
      for (const section of sections) section.remove();
    },
  };
}
