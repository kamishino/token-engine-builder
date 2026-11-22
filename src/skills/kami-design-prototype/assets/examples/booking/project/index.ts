import type { ProjectView } from './catalog/catalog.ts';
import { createBooking } from './components/booking/booking.ts';
import { clonePage, replaceFlow } from './pages/booking-pages.ts';

export { mountCatalog } from './catalog/catalog.ts';

export function renderPreview(root: HTMLElement): ProjectView {
  if (!root || typeof root.replaceChildren !== 'function') {
    throw new Error('renderPreview requires an HTMLElement root (#preview-root)');
  }
  const doc = root.ownerDocument ?? document;
  const main = clonePage(doc, 'booking-preview');
  const booking = createBooking(doc);
  replaceFlow(main, booking);
  root.replaceChildren(main);
  return {
    destroy() {
      booking.destroy();
      main.remove();
    },
  };
}
