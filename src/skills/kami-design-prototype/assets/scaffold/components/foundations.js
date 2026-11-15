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

function renderOverviewControls(container) {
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

export function mountFoundations(doc) {
  if (!doc) throw new Error('mountFoundations requires a document');
  const overviewControls = doc.querySelector('#overview-controls');
  if (!overviewControls)
    throw new Error('mountFoundations: missing required root #overview-controls');
  const micro = doc.querySelector('#spacing-micro');
  if (!micro) throw new Error('mountFoundations: missing required root #spacing-micro');
  const overviewType = overviewControls.querySelector('.overview-type');
  renderOverviewControls(overviewControls);
  if (overviewType) overviewControls.prepend(overviewType);
  const insertedOverview = [...overviewControls.children].filter((node) => node !== overviewType);
  const microButton = el('button', 'sample-button sample-button-secondary spacing-icon-control');
  microButton.type = 'button';
  microButton.append(createIcon('check'), el('span', '', 'Save'));
  const microField = createFormControl({
    id: 'spacing-field',
    label: 'Field group',
    help: 'Label and help share micro-spacing.',
  });
  micro.append(microButton, microField);
  return {
    destroy() {
      for (const node of insertedOverview) node.remove();
      microButton.remove();
      microField.remove();
    },
  };
}
