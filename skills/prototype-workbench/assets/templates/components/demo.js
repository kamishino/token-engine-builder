import { createIcon } from './icons.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
let mountSequence = 0;
const mountId = (kind) => `workbench-${kind}-${++mountSequence}`;
const BUTTON_VARIANTS = ['primary', 'secondary', 'inverted', 'outlined'];

export function renderButton(container, variant = 'primary') {
  if (!BUTTON_VARIANTS.includes(variant)) throw new Error(`Unknown button variant: ${variant}`);
  const button = el('button', `sample-button sample-button-${variant}`, 'Save');
  button.type = 'button';
  button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', () => {
    const saved = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(saved));
    button.textContent = saved ? 'Saved' : 'Save';
  });
  container.replaceChildren(button);
}

export function createFormControl({
  id,
  label,
  type = 'text',
  help = '',
  required = false,
  disabled = false,
  readOnly = false,
  options = [],
}) {
  const supported = ['text', 'email', 'password', 'textarea', 'select', 'checkbox', 'radio'];
  if (!supported.includes(type)) throw new Error(`Unsupported form control type: ${type}`);
  if (!id || !label)
    throw new Error('Form controls require a caller-supplied id and visible label');
  const group = type === 'radio';
  const wrap = el(group ? 'fieldset' : 'div', `sample-field sample-field-${type}`);
  const labelNode = el(
    group ? 'legend' : 'label',
    'sample-field-label',
    `${label}${required ? ' (required)' : ''}`,
  );
  if (!group) labelNode.htmlFor = id;
  const describedBy = `${help ? `${id}-help ` : ''}${id}-error`;
  wrap.append(labelNode);
  const decorate = (control) => {
    control.className = 'sample-control';
    control.required = required;
    control.disabled = disabled;
    control.setAttribute('aria-describedby', describedBy);
    if (['text', 'email', 'password', 'textarea'].includes(type)) control.readOnly = readOnly;
    return control;
  };
  if (group) {
    wrap.id = id;
    wrap.disabled = disabled;
    options.forEach((option, index) => {
      const value = typeof option === 'string' ? option : option.value;
      const text = typeof option === 'string' ? option : option.label;
      const row = el('div', 'sample-choice');
      const input = decorate(el('input'));
      input.type = 'radio';
      input.id = `${id}-${index}`;
      input.name = id;
      input.value = value;
      const choiceLabel = el('label', '', text);
      choiceLabel.htmlFor = input.id;
      row.append(input, choiceLabel);
      wrap.append(row);
    });
  } else {
    const control = decorate(el(type === 'textarea' || type === 'select' ? type : 'input'));
    control.id = id;
    control.name = id;
    if (control.tagName === 'INPUT') control.type = type;
    if (type === 'select') {
      for (const option of options) {
        const item = el('option', '', typeof option === 'string' ? option : option.label);
        item.value = typeof option === 'string' ? option : option.value;
        control.append(item);
      }
    }
    wrap.append(control);
  }
  if (help) {
    const note = el('p', 'sample-field-help', help);
    note.id = `${id}-help`;
    wrap.append(note);
  }
  const error = el('p', 'sample-field-error');
  error.id = `${id}-error`;
  error.hidden = true;
  error.setAttribute('aria-live', 'polite');
  wrap.append(error);
  return wrap;
}

export function renderForms(container) {
  const id = mountId('forms');
  const atoms = el('section', 'sample-form-atoms');
  atoms.append(el('h3', 'sample-h3', 'Field atoms'));
  const fields = el('div', 'sample-form-fields');
  fields.append(
    createFormControl({ id: `${id}-text`, label: 'Name', help: 'Use your preferred name.' }),
    createFormControl({
      id: `${id}-email`,
      label: 'Email',
      type: 'email',
      required: true,
      help: 'Required; example@example.com',
    }),
    createFormControl({
      id: `${id}-password`,
      label: 'Password',
      type: 'password',
      help: 'Prototype: do not enter a real password.',
    }),
    createFormControl({ id: `${id}-message`, label: 'Message', type: 'textarea' }),
    createFormControl({
      id: `${id}-select`,
      label: 'Topic',
      type: 'select',
      options: ['General', 'Design', 'Accessibility'],
    }),
    createFormControl({ id: `${id}-checkbox`, label: 'Include updates', type: 'checkbox' }),
    createFormControl({
      id: `${id}-radio`,
      label: 'Contact preference',
      type: 'radio',
      options: ['Email', 'No contact'],
    }),
    createFormControl({
      id: `${id}-disabled`,
      label: 'Disabled field',
      disabled: true,
      help: 'Unavailable in this example.',
    }),
    createFormControl({
      id: `${id}-readonly`,
      label: 'Read-only field',
      readOnly: true,
      help: 'This value can be selected, not edited.',
    }),
  );
  fields.querySelector(`#${id}-readonly`).value = 'Read-only value';
  atoms.append(fields);
  const molecule = el('section', 'sample-form-molecule');
  molecule.append(el('h3', 'sample-h3', 'Form molecule · local validation'));
  const form = el('form', 'sample-validation-form');
  form.noValidate = true;
  const field = createFormControl({
    id: `${id}-validate`,
    label: 'Email for local validation',
    type: 'email',
    required: true,
    help: 'Nothing is sent or stored.',
  });
  const input = field.querySelector('input');
  input.autocomplete = 'email';
  const error = field.querySelector('.sample-field-error');
  const submit = el('button', 'sample-button sample-button-primary', 'Validate email');
  submit.type = 'submit';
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

export function renderOverviewControls(container) {
  const id = mountId('overview');
  const tile = (title) => {
    const section = el('section', 'overview-tile overview-control-specimen');
    section.append(el('h3', 'sample-label', title));
    return section;
  };
  const buttons = tile('Button variants');
  const variants = el('div', 'sample-button-variants');
  for (const variant of BUTTON_VARIANTS) {
    const item = el('div', 'sample-button-variant');
    item.append(el('span', 'sample-caption', variant));
    const host = el('div');
    renderButton(host, variant);
    item.append(host);
    variants.append(item);
  }
  const disabled = el('button', 'sample-button', 'Disabled');
  disabled.type = 'button';
  disabled.disabled = true;
  variants.append(disabled);
  buttons.append(variants);

  const icons = tile('Local Lucide icons');
  const search = createFormControl({
    id: `${id}-search`,
    label: 'Search icons',
    help: 'Filters the local icon names below.',
  });
  const input = search.querySelector('input');
  input.type = 'search';
  const gallery = el('div', 'sample-icon-gallery');
  const empty = el('p', 'sample-field-help');
  empty.setAttribute('role', 'status');
  const names = [
    'menu',
    'panel-left-close',
    'panel-left-open',
    'home',
    'search',
    'user',
    'moon',
    'sun',
    'tag',
    'trash-2',
    'pencil',
    'arrow-right',
    'check',
    'x',
    'grid-3x3',
  ];
  const specimens = names.map((name) => {
    const specimen = el('span', 'sample-icon-specimen');
    specimen.append(createIcon(name), el('span', '', name));
    gallery.append(specimen);
    return specimen;
  });
  input.addEventListener('input', () => {
    const query = input.value.trim().toLowerCase();
    let count = 0;
    specimens.forEach((specimen, index) => {
      specimen.hidden = !names[index].includes(query);
      if (!specimen.hidden) count++;
    });
    empty.textContent = count
      ? `${count} icons shown`
      : 'No matching icons. Clear search to show all icons.';
  });
  icons.append(search, gallery, empty);

  const navigation = tile('Example navigation');
  const nav = el('div', 'sample-icon-navigation');
  nav.setAttribute('role', 'group');
  nav.setAttribute('aria-label', 'Select an example item');
  const status = el('p', 'sample-field-help', 'Home selected · local example only');
  status.setAttribute('role', 'status');
  for (const [name, label] of [
    ['home', 'Home'],
    ['user', 'Profile'],
    ['grid-3x3', 'Collection'],
  ]) {
    const button = el('button', 'sample-button sample-button-outlined');
    button.type = 'button';
    button.setAttribute('aria-label', `Select ${label}`);
    button.setAttribute('aria-pressed', String(name === 'home'));
    button.append(createIcon(name));
    button.addEventListener('click', () => {
      nav
        .querySelectorAll('button')
        .forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
      status.textContent = `${label} selected · local example only`;
    });
    nav.append(button);
  }
  navigation.append(nav, status);

  const micro = tile('Micro-spacing · icon + label');
  const action = el('button', 'sample-button sample-button-secondary sample-icon-label');
  action.type = 'button';
  action.setAttribute('aria-pressed', 'false');
  action.append(createIcon('tag'), el('span', '', 'Save label'));
  action.addEventListener('click', () => {
    const pressed = action.getAttribute('aria-pressed') !== 'true';
    action.setAttribute('aria-pressed', String(pressed));
    action.querySelector('span').textContent = pressed ? 'Label saved' : 'Save label';
  });
  micro.append(
    action,
    createFormControl({
      id: `${id}-note`,
      label: 'Label and help rhythm',
      help: 'Shared field spacing aliases.',
    }),
  );
  container.replaceChildren(buttons, icons, navigation, micro);
}

export function renderCard(container, headingTag = 'h3') {
  const card = el('article', 'sample-card');
  const heading = el(headingTag, 'sample-h3', 'Layout study');
  const body = el(
    'p',
    'sample-body sample-measure',
    'Template sample card. Replace this neutral copy with the consumer reference content.',
  );
  const host = el('div');
  renderButton(host);
  card.append(heading, body, host);
  container.replaceChildren(card);
}
export function renderCollection(container, headingTag = 'h2') {
  const wrap = el('div', 'page-grid-layout sample-collection');
  const first = el('div', 'sample-collection-item');
  const second = el('div', 'sample-collection-item');
  renderCard(first, headingTag);
  renderCard(second, headingTag);
  wrap.append(first, second);
  container.replaceChildren(wrap);
}
function pageRegion(container, tag, content) {
  const region = el(tag, 'page-grid');
  region.dataset.pageGrid = '';
  const inner = el('div');
  inner.append(...content);
  region.append(inner);
  container.append(region);
  return region;
}
export function renderPreview(container) {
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
