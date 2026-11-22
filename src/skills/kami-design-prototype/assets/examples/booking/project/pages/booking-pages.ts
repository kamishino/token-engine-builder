import pagesHtml from './booking.html?raw';

export function clonePage(doc: Document, id: string): HTMLElement {
  const host = doc.createElement('div');
  host.innerHTML = pagesHtml;
  const template = host.querySelector<HTMLTemplateElement>(`template#${id}`);
  if (!template) throw new Error(`booking pages are missing template #${id}`);
  const node = (template.content.cloneNode(true) as DocumentFragment).firstElementChild;
  if (!(node instanceof HTMLElement)) throw new Error(`${id} has no element`);
  return node;
}

export function replaceFlow(page: HTMLElement, booking: { element: HTMLElement }): void {
  const slot = page.querySelector<HTMLElement>('[data-booking-slot="flow"]');
  if (!slot) throw new Error('booking page is missing its flow slot');
  slot.replaceWith(booking.element);
}
