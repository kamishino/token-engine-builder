import { createFoundationDemo } from './foundation-demo.ts';

/** Catalog sections that show this component. One specimens file sits beside every component. */
export function mountFoundationDemoSpecimens(doc: Document): HTMLElement[] {
  return [createFoundationDemo(doc, 'catalog')];
}
