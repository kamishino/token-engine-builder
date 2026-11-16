import { createUiButton, createUiField } from '../ui/dom.js';

export const BOOKING_DATES = [
  { value: '2026-11-20', label: 'Fri 20 Nov 2026' },
  { value: '2026-11-21', label: 'Sat 21 Nov 2026' },
  { value: '2026-11-24', label: 'Tue 24 Nov 2026' },
];

export const BOOKING_SLOTS = ['09:00', '10:30', '13:00', '15:30'];

let bookingSequence = 0;

export function createBooking(doc) {
  const id = `booking-${++bookingSequence}`;
  const controller = new AbortController();
  const signal = controller.signal;

  const wrap = doc.createElement('div');
  wrap.className = 'booking-flow';

  const dateResult = createUiField(doc, {
    id: `${id}-date`,
    label: 'Choose a date',
    type: 'select',
    options: BOOKING_DATES.map((date) => ({ value: date.value, label: date.label })),
  });
  const dateField = dateResult.element;
  const dateSelect = dateResult.control;
  dateSelect.value = '';

  const slotResult = createUiField(doc, {
    id: `${id}-slots`,
    label: 'Choose a time slot',
    type: 'radio',
    options: [...BOOKING_SLOTS],
  });
  const slotField = slotResult.element;

  const placeholder = doc.createElement('option');
  placeholder.value = '';
  placeholder.textContent = 'Choose a date';
  dateSelect.prepend(placeholder);
  const actions = doc.createElement('div');
  actions.className = 'booking-actions';
  const confirm = createUiButton(doc, { label: 'Confirm booking', variant: 'primary', type: 'button' });
  const reset = createUiButton(doc, { label: 'Reset', variant: 'outlined', type: 'button' });
  actions.append(confirm, reset);

  const status = doc.createElement('p');
  status.className = 'booking-status';
  status.setAttribute('role', 'status');
  status.textContent = 'Local prototype: choose a date and a slot. Nothing is sent or stored.';

  wrap.append(dateField, slotField, actions, status);

  function selectedSlot() {
    return slotField.querySelector('input[type="radio"]:checked')?.value ?? '';
  }
  function selectedDate() {
    return BOOKING_DATES.find((date) => date.value === dateSelect.value);
  }
  function refreshHint() {
    const date = selectedDate();
    const slot = selectedSlot();
    if (date && slot)
      status.textContent = `Selected: ${date.label} at ${slot}. Confirm to keep this local state.`;
    else if (date) status.textContent = `Selected: ${date.label}. Choose a time slot.`;
    else if (slot) status.textContent = `Selected: ${slot}. Choose a date.`;
    else
      status.textContent = 'Local prototype: choose a date and a slot. Nothing is sent or stored.';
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
      for (const radio of slotField.querySelectorAll('input[type="radio"]')) radio.checked = false;
      refreshHint();
    },
    { signal },
  );

  return {
    element: wrap,
    destroy() {
      controller.abort();
      wrap.remove();
    },
  };
}
