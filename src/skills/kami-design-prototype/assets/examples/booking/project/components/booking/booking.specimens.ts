import { appendSpacingEvidence } from '../../../components/spacing-evidence.js';
import { clonePage, replaceFlow } from '../../pages/booking-pages.ts';
import { createBooking } from './booking.ts';

/** Catalog section for the booking flow; the live flow registers its own cleanup. */
export function mountBookingSpecimens(doc: Document, cleanups: Array<() => void>): HTMLElement[] {
  const section = clonePage(doc, 'booking-catalog');
  section.dataset.projectSource = 'src/project/components/booking/booking.ts';
  const booking = createBooking(doc);
  replaceFlow(section, booking);
  cleanups.push(() => booking.destroy());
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
  return [section];
}
