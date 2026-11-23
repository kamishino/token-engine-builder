import { createFoundationDemo } from './foundation-demo.ts';

/** Catalog sections that show this component. One specimens file sits beside every component. */
export function mountFoundationDemoSpecimens(doc: Document): HTMLElement[] {
  const section = createFoundationDemo(doc, 'catalog');
  section.dataset.projectSource = 'src/project/components/foundation-demo/foundation-demo.ts';
  return [section];
}
