import { appendSpacingEvidence } from '../components/spacing-evidence.js';
import { createBooking } from './components/booking/booking.ts';
import pagesHtml from './pages/booking.html?raw';

interface ProjectView {
  destroy(): void;
}

function clonePage(doc: Document, id: string): HTMLElement {
  const host = doc.createElement('div');
  host.innerHTML = pagesHtml;
  const template = host.querySelector<HTMLTemplateElement>(`template#${id}`);
  if (!template) throw new Error(`booking pages are missing template #${id}`);
  const node = (template.content.cloneNode(true) as DocumentFragment).firstElementChild;
  if (!(node instanceof HTMLElement)) throw new Error(`${id} has no element`);
  return node;
}

function replaceFlow(page: HTMLElement, booking: { element: HTMLElement }): void {
  const slot = page.querySelector<HTMLElement>('[data-booking-slot="flow"]');
  if (!slot) throw new Error('booking page is missing its flow slot');
  slot.replaceWith(booking.element);
}

export function mountCatalog(root: HTMLElement): ProjectView {
  if (!root || typeof root.replaceChildren !== 'function') {
    throw new Error('mountCatalog requires an HTMLElement root (#project-catalog)');
  }
  const doc = root.ownerDocument ?? document;
  const section = clonePage(doc, 'booking-catalog');
  const booking = createBooking(doc);
  replaceFlow(section, booking);
  appendSpacingEvidence(section, 'micro', [
    {
      label: 'Flow row gap',
      target: '.booking-flow',
      property: 'row-gap',
      token: '--sandbox-semantic-spacing-4',
    },
    {
      label: 'Action gap',
      target: '.booking-actions',
      property: 'column-gap',
      token: '--sandbox-semantic-spacing-3',
    },
    {
      label: 'Field to field gap',
      from: '.booking-flow > :nth-child(1)',
      to: '.booking-flow > :nth-child(2)',
      token: '--sandbox-semantic-spacing-4',
    },
  ]);
  root.replaceChildren(section);
  return {
    destroy() {
      booking.destroy();
      section.remove();
    },
  };
}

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
