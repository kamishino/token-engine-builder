import { createBooking } from './booking.js';
import { appendSpacingEvidence } from './spacing-evidence.js';

export const typeAliases = {
  small: 'body-sm',
  lead: 'body-lg',
  title: 'h2',
  heading: 'h3',
  price: 'body-lg',
  'card-title': 'body',
};

export function mountCatalog(root) {
  if (!root || typeof root.replaceChildren !== 'function') {
    throw new Error('mountCatalog requires an HTMLElement root (#project-catalog)');
  }
  const doc = root.ownerDocument ?? document;
  const section = doc.createElement('section');
  section.id = 'booking-slots';
  section.className = 'chapter';
  section.dataset.catalogSection = '';
  section.setAttribute('aria-labelledby', 'booking-slots-heading');
  const heading = doc.createElement('h2');
  heading.id = 'booking-slots-heading';
  heading.className = 'section-heading';
  heading.tabIndex = -1;
  const chip = doc.createElement('span');
  chip.className = 'atomic-chip';
  chip.dataset.atomicLevel = 'molecule';
  chip.textContent = 'Molecule';
  heading.append(doc.createTextNode('Appointment booking '), chip);
  const note = doc.createElement('p');
  note.className = 'section-note';
  note.textContent =
    'Date and slot selection with local confirmation and reset. Local prototype state only.';
  const booking = createBooking(doc);
  section.append(heading, note, booking.element);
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

export function renderPreview(root) {
  if (!root || typeof root.replaceChildren !== 'function') {
    throw new Error('renderPreview requires an HTMLElement root (#preview-root)');
  }
  const doc = root.ownerDocument ?? document;
  const heading = doc.createElement('h1');
  heading.className = 'sample-h1';
  heading.textContent = 'Appointment booking';
  const note = doc.createElement('p');
  note.className = 'sample-body';
  note.textContent = 'Choose a date and a slot, then confirm. Local prototype state only.';
  const booking = createBooking(doc);
  const main = doc.createElement('main');
  main.className = 'page-grid';
  main.dataset.pageGrid = '';
  main.append(heading, note, booking.element);
  root.replaceChildren(main);
  return {
    destroy() {
      booking.destroy();
      main.remove();
    },
  };
}
