import { createUiButton } from '../ui/dom.js';
import { renderButtonSpecimen } from '../components/foundations.js';
import { appendSpacingEvidence } from '../components/spacing-evidence.js';
import {
  renderCard,
  renderCollection,
  renderForms,
  renderSamplePreview,
} from './components/sample-library/sample-specimens.ts';

interface ProjectView {
  destroy(): void;
}

function section(doc: Document, id: string, label: string, chip?: string): HTMLElement {
  const node = doc.createElement('section');
  node.id = id;
  node.className = 'chapter';
  node.dataset.catalogSection = '';
  node.setAttribute('aria-labelledby', `${id}-heading`);
  const heading = doc.createElement('h2');
  heading.id = `${id}-heading`;
  heading.className = 'section-heading';
  heading.tabIndex = -1;
  heading.append(doc.createTextNode(label));
  if (chip) {
    const chipNode = doc.createElement('span');
    chipNode.className = 'atomic-chip';
    chipNode.dataset.atomicLevel = chip;
    chipNode.textContent = chip.charAt(0).toUpperCase() + chip.slice(1);
    heading.append(doc.createTextNode(' '), chipNode);
  }
  node.append(heading);
  return node;
}

function specimen(doc: Document, id: string, className?: string): HTMLElement {
  const host = doc.createElement('div');
  host.id = id;
  if (className) host.className = className;
  return host;
}

export function mountCatalog(root: HTMLElement): ProjectView {
  if (!root || typeof root.replaceChildren !== 'function') {
    throw new Error('mountCatalog requires an HTMLElement root (#project-catalog)');
  }
  const doc = root.ownerDocument ?? document;

  const buttons = section(doc, 'buttons', 'Buttons', 'atom');
  const buttonRow = doc.createElement('div');
  buttonRow.className = 'button-specimen-row';
  const primary = specimen(doc, 'button-specimen');
  const secondary = specimen(doc, 'button-secondary');
  const inverted = specimen(doc, 'button-inverted');
  const outlined = specimen(doc, 'button-outlined');
  const disabled = createUiButton(doc, {
    label: 'Unavailable',
    variant: 'secondary',
    type: 'button',
  }) as HTMLButtonElement;
  disabled.disabled = true;
  buttonRow.append(primary, secondary, inverted, outlined, disabled);
  buttons.append(buttonRow);

  const forms = section(doc, 'forms', 'Forms');
  const atomsHeading = doc.createElement('h3');
  atomsHeading.className = 'subsection-heading';
  atomsHeading.textContent = 'Field atoms';
  const moleculeHeading = doc.createElement('h3');
  moleculeHeading.className = 'subsection-heading';
  moleculeHeading.textContent = 'Form molecule';
  const formsNote = doc.createElement('p');
  formsNote.className = 'section-note';
  formsNote.textContent = 'Native controls and a local validation example. No data is sent.';
  const formsSpecimen = specimen(doc, 'forms-specimen');
  forms.append(atomsHeading, moleculeHeading, formsNote, formsSpecimen);

  const cards = section(doc, 'cards', 'Cards', 'molecule');
  const cardsNote = doc.createElement('p');
  cardsNote.className = 'section-note';
  cardsNote.textContent = 'A heading, body copy, and action composed from atoms.';
  const cardSpecimen = specimen(doc, 'card-specimen', 'sample-card-wrap');
  cards.append(cardsNote, cardSpecimen);

  const collections = section(doc, 'collections', 'Collections', 'organism');
  const collectionsNote = doc.createElement('p');
  collectionsNote.className = 'section-note';
  collectionsNote.textContent = 'A collection composed from the shared cards.';
  const collectionSpecimen = specimen(doc, 'collection-specimen');
  collections.append(collectionsNote, collectionSpecimen);

  const layouts = section(doc, 'page-layouts', 'Page layouts', 'templates');
  const layoutsNote = doc.createElement('p');
  layoutsNote.className = 'section-note';
  layoutsNote.textContent =
    'The applied page composes atoms, molecules and organisms into one template.';
  const open = doc.createElement('a');
  open.href = './preview.html';
  open.target = '_blank';
  open.rel = 'noreferrer';
  open.textContent = 'Open the applied template';
  layouts.append(layoutsNote, open);

  renderButtonSpecimen(primary);
  renderButtonSpecimen(secondary, 'secondary');
  renderButtonSpecimen(inverted, 'inverted');
  renderButtonSpecimen(outlined, 'outlined');
  renderForms(formsSpecimen);
  renderCard(cardSpecimen);
  renderCollection(collectionSpecimen, 'h3');

  appendSpacingEvidence(primary, 'micro', [
    {
      label: 'Button padding (block)',
      target: '.btn',
      property: 'padding-block-start',
      token: '--sandbox-component-button-padding-block',
    },
    {
      label: 'Button padding (inline)',
      target: '.btn',
      property: 'padding-inline-start',
      token: '--sandbox-component-button-padding-inline',
    },
  ]);
  appendSpacingEvidence(cardSpecimen, 'micro', [
    {
      label: 'Card padding',
      target: '.sample-card',
      property: 'padding-block-start',
      token: '--sandbox-component-card-padding',
    },
    {
      label: 'Card row gap',
      target: '.sample-card',
      property: 'row-gap',
      token: '--sandbox-component-card-gap',
    },
  ]);
  appendSpacingEvidence(collectionSpecimen, 'macro', [
    {
      label: 'Collection column gap',
      target: '.sample-collection',
      property: 'column-gap',
      token: '--sandbox-component-page-grid-gap',
    },
  ]);

  root.replaceChildren(buttons, forms, cards, collections, layouts);
  return {
    destroy() {
      for (const node of [buttons, forms, cards, collections, layouts]) node.remove();
    },
  };
}

export function renderPreview(root: HTMLElement): ProjectView {
  if (!root || typeof root.replaceChildren !== 'function') {
    throw new Error('renderPreview requires an HTMLElement root (#preview-root)');
  }
  root.replaceChildren();
  renderSamplePreview(root);
  return {
    destroy() {
      root.replaceChildren();
    },
  };
}
