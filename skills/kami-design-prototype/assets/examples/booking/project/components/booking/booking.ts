import { createUiButton, createUiField } from '../../../ui/dom.js';
import flowHtml from './booking.html?raw';

export interface BookingDate {
  readonly value: string;
  readonly label: string;
}

export interface BookingView {
  element: HTMLElement;
  destroy(): void;
}

export const BOOKING_DATES: readonly BookingDate[] = [
  { value: '2026-11-20', label: 'Fri 20 Nov 2026' },
  { value: '2026-11-21', label: 'Sat 21 Nov 2026' },
  { value: '2026-11-24', label: 'Tue 24 Nov 2026' },
];

export const BOOKING_SLOTS: readonly string[] = ['09:00', '10:30', '13:00', '15:30'];

const IDLE_HINT = 'Local prototype: choose a date and a slot. Nothing is sent or stored.';

let bookingSequence = 0;
const templateCache = new WeakMap<Document, HTMLTemplateElement>();

function flowTemplate(doc: Document): HTMLTemplateElement {
  const cached = templateCache.get(doc);
  if (cached) return cached;
  const host = doc.createElement('div');
  host.innerHTML = flowHtml;
  const template = host.querySelector<HTMLTemplateElement>('template#booking-flow');
  if (!template) throw new Error('booking component is missing template #booking-flow');
  templateCache.set(doc, template);
  return template;
}

function requirePlaceholder(flow: HTMLElement, name: string): HTMLElement {
  const found = flow.querySelector<HTMLElement>(`[data-booking-placeholder="${name}"]`);
  if (!found) throw new Error(`booking template is missing the ${name} placeholder`);
  return found;
}

/**
 * One booking flow, shared by the Catalog specimen and the Preview page so a
 * behavior change lands once. Local state only; nothing is submitted.
 */
export function createBooking(doc: Document): BookingView {
  const id = `booking-${++bookingSequence}`;
  const controller = new AbortController();
  const signal = controller.signal;

  const flow = (flowTemplate(doc).content.cloneNode(true) as DocumentFragment).firstElementChild;
  if (!(flow instanceof HTMLElement)) throw new Error('booking template has no element');

  const dateResult = createUiField(doc, {
    id: `${id}-date`,
    label: 'Choose a date',
    type: 'select',
    options: BOOKING_DATES.map((date) => ({ value: date.value, label: date.label })),
  });
  const dateField: HTMLElement = dateResult.element;
  const dateSelect = dateResult.control as HTMLSelectElement;
  dateSelect.value = '';

  const slotResult = createUiField(doc, {
    id: `${id}-slots`,
    label: 'Choose a time slot',
    type: 'radio',
    options: [...BOOKING_SLOTS],
  });
  const slotField: HTMLElement = slotResult.element;

  const placeholder = doc.createElement('option');
  placeholder.value = '';
  placeholder.textContent = 'Choose a date';
  dateSelect.prepend(placeholder);

  const actions = doc.createElement('div');
  actions.className = 'booking-actions';
  const confirm = createUiButton(doc, {
    label: 'Confirm booking',
    variant: 'primary',
    type: 'button',
  }) as HTMLButtonElement;
  const reset = createUiButton(doc, { label: 'Reset', variant: 'outlined', type: 'button' }) as HTMLButtonElement;
  actions.append(confirm, reset);

  const status = doc.createElement('p');
  status.className = 'booking-status';
  status.setAttribute('role', 'status');
  status.textContent = IDLE_HINT;

  requirePlaceholder(flow, 'date').replaceWith(dateField);
  requirePlaceholder(flow, 'slots').replaceWith(slotField);
  requirePlaceholder(flow, 'actions').replaceWith(actions);
  requirePlaceholder(flow, 'status').replaceWith(status);

  function selectedSlot(): string {
    return slotField.querySelector<HTMLInputElement>('input[type="radio"]:checked')?.value ?? '';
  }
  function selectedDate(): BookingDate | undefined {
    return BOOKING_DATES.find((date) => date.value === dateSelect.value);
  }
  function refreshHint(): void {
    const date = selectedDate();
    const slot = selectedSlot();
    if (date && slot)
      status.textContent = `Selected: ${date.label} at ${slot}. Confirm to keep this local state.`;
    else if (date) status.textContent = `Selected: ${date.label}. Choose a time slot.`;
    else if (slot) status.textContent = `Selected: ${slot}. Choose a date.`;
    else status.textContent = IDLE_HINT;
  }

  dateSelect.addEventListener('change', refreshHint, { signal });
  slotField.addEventListener('change', refreshHint, { signal });
  confirm.addEventListener(
    'click',
    () => {
      const date = selectedDate();
      const slot = selectedSlot();
      if (!date || !slot) {
        status.textContent = 'Choose both a date and a time slot before confirming.';
        return;
      }
      status.textContent = `Confirmed (local prototype state): ${date.label} at ${slot}. Nothing was booked or sent.`;
    },
    { signal },
  );
  reset.addEventListener(
    'click',
    () => {
      dateSelect.value = '';
      for (const radio of slotField.querySelectorAll<HTMLInputElement>('input[type="radio"]')) {
        radio.checked = false;
      }
      refreshHint();
    },
    { signal },
  );

  return {
    element: flow,
    destroy() {
      controller.abort();
      flow.remove();
    },
  };
}
