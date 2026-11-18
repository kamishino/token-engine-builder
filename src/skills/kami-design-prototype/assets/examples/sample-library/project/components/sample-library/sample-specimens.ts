import { createUiButton, createUiField } from '../../../ui/dom.js';
import { renderButtonSpecimen } from '../../../components/foundations.js';

type HeadingTag = 'h2' | 'h3';
type RegionTag = 'header' | 'main' | 'section' | 'footer';

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

let mountSequence = 0;

export function renderForms(container: HTMLElement): void {
  const ownerDoc = container.ownerDocument ?? document;
  const id = `workbench-forms-${++mountSequence}`;
  const atoms = el('section', 'sample-form-atoms');
  atoms.append(el('h3', 'sample-h3', 'Field atoms'));
  const fields = el('div', 'sample-form-fields');
  fields.append(
    createUiField(ownerDoc, { id: `${id}-text`, label: 'Name', help: 'Use your preferred name.' })
      .element,
    createUiField(ownerDoc, {
      id: `${id}-email`,
      label: 'Email',
      type: 'email',
      required: true,
      help: 'Required; example@example.com',
    }).element,
    createUiField(ownerDoc, {
      id: `${id}-password`,
      label: 'Password',
      type: 'password',
      help: 'Prototype: do not enter a real password.',
    }).element,
    createUiField(ownerDoc, { id: `${id}-message`, label: 'Message', type: 'textarea' }).element,
    createUiField(ownerDoc, {
      id: `${id}-select`,
      label: 'Topic',
      type: 'select',
      options: ['General', 'Design', 'Accessibility'],
    }).element,
    createUiField(ownerDoc, { id: `${id}-checkbox`, label: 'Include updates', type: 'checkbox' })
      .element,
    createUiField(ownerDoc, {
      id: `${id}-radio`,
      label: 'Contact preference',
      type: 'radio',
      options: ['Email', 'No contact'],
    }).element,
    createUiField(ownerDoc, {
      id: `${id}-disabled`,
      label: 'Disabled field',
      disabled: true,
      help: 'Unavailable in this example.',
    }).element,
    createUiField(ownerDoc, {
      id: `${id}-readonly`,
      label: 'Read-only field',
      readOnly: true,
      help: 'This value can be selected, not edited.',
    }).element,
  );
  const readOnly = fields.querySelector<HTMLInputElement>(`#${id}-readonly`);
  if (readOnly) readOnly.value = 'Read-only value';
  atoms.append(fields);

  const molecule = el('section', 'sample-form-molecule');
  molecule.append(el('h3', 'sample-h3', 'Form molecule · local validation'));
  const form = el('form', 'sample-validation-form');
  form.noValidate = true;
  const validateField = createUiField(ownerDoc, {
    id: `${id}-validate`,
    label: 'Email for local validation',
    type: 'email',
    required: true,
    help: 'Nothing is sent or stored.',
  });
  const field: HTMLElement = validateField.element;
  const input = validateField.control as HTMLInputElement;
  input.autocomplete = 'email';
  const error: HTMLElement = validateField.error;
  const submit = createUiButton(ownerDoc, {
    label: 'Validate email',
    variant: 'primary',
    type: 'submit',
  });
  const status = el('p', 'sample-form-status');
  status.setAttribute('role', 'status');
  form.append(field, submit, status);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const valid = input.validity.valid;
    input.setAttribute('aria-invalid', String(!valid));
    error.hidden = valid;
    error.textContent = valid ? '' : 'Error: enter a valid email address (required).';
    status.textContent = valid ? 'Valid — prototype only: no data was sent' : '';
    if (valid) status.dataset.status = 'success';
    else delete status.dataset.status;
    if (!valid) input.focus();
  });
  input.addEventListener('input', () => {
    status.textContent = '';
    if (input.getAttribute('aria-invalid') === 'true' && input.validity.valid) {
      input.removeAttribute('aria-invalid');
      error.hidden = true;
      error.textContent = '';
    }
  });
  molecule.append(form);

  container.replaceChildren(atoms, molecule);
}

export function renderCard(container: HTMLElement, headingTag: HeadingTag = 'h3'): void {
  const card = el('article', 'sample-card');
  const heading = el(headingTag, 'sample-h3', 'Layout study');
  const body = el(
    'p',
    'sample-body sample-measure',
    'Template sample card. Replace this neutral copy with the consumer reference content.',
  );
  const host = el('div');
  renderButtonSpecimen(host);
  card.append(heading, body, host);
  container.replaceChildren(card);
}

export function renderCollection(container: HTMLElement, headingTag: HeadingTag = 'h2'): void {
  const wrap = el('div', 'page-grid-layout sample-collection');
  const first = el('div', 'sample-collection-item');
  const second = el('div', 'sample-collection-item');
  renderCard(first, headingTag);
  renderCard(second, headingTag);
  wrap.append(first, second);
  container.replaceChildren(wrap);
}

function pageRegion(container: HTMLElement, tag: RegionTag, content: Node[]): HTMLElement {
  const region = el(tag, 'page-grid');
  region.dataset.pageGrid = '';
  const inner = el('div');
  inner.append(...content);
  region.append(inner);
  container.append(region);
  return region;
}

export function renderSamplePreview(container: HTMLElement): void {
  const headerContent = [el('p', 'sample-body', 'Sample library header')];
  const title = el('h1', 'sample-h1', 'Sample library');
  const collection = el('div');
  renderCollection(collection, 'h2');
  const forms = el('section', 'sample-preview-forms');
  forms.append(el('h2', 'sample-h2', 'Forms'));
  const fields = el('div');
  renderForms(fields);
  forms.append(fields);
  pageRegion(container, 'header', headerContent);
  const main = el('main');
  main.className = 'page-grid';
  main.dataset.pageGrid = '';
  const mainInner = el('div');
  mainInner.append(title, collection);
  main.append(mainInner);
  container.append(main);
  pageRegion(container, 'section', [forms]);
  pageRegion(container, 'footer', [el('p', 'sample-body', 'Sample library footer')]);
}
