import { createUiButton, createUiField } from '../ui/dom.js';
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

/**
 * Fixed Save/Saved toggle specimen for the foundations overview. This is
 * explicitly a demonstration, not a reusable consumer action: project code
 * must use createUiButton and bind its own behavior.
 */
export function renderButtonSpecimen(container, variant = 'primary') {
  if (!BUTTON_VARIANTS.includes(variant)) throw new Error(`Unknown button variant: ${variant}`);
  const ownerDoc = container.ownerDocument ?? document;
  const pressed = { value: false };
  const button = createUiButton(ownerDoc, { label: 'Save', variant });
  button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', () => {
    pressed.value = !pressed.value;
    button.setAttribute('aria-pressed', String(pressed.value));
    button.querySelector('[data-ui-part="label"]').textContent = pressed.value ? 'Saved' : 'Save';
  });
  container.replaceChildren(button);
}


function renderOverviewControls(container) {
  const ownerDoc = container.ownerDocument ?? document;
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
    renderButtonSpecimen(host, variant);
    item.append(host);
    variants.append(item);
  }
  const disabled = el('button', 'sample-button', 'Disabled');
  disabled.type = 'button';
  disabled.disabled = true;
  variants.append(disabled);
  buttons.append(variants);

  const icons = tile('Local Lucide icons');
  const searchField = createUiField(ownerDoc, {
    id: `${id}-search`,
    label: 'Search icons',
    help: 'Filters the local icon names below.',
  });
  const search = searchField.element;
  const input = searchField.control;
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
    createUiField(ownerDoc, {
      id: `${id}-note`,
      label: 'Label and help rhythm',
      help: 'Shared field spacing aliases.',
    }).element,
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
  const microFieldResult = createUiField(doc, {
    id: 'spacing-field',
    label: 'Field group',
    help: 'Label and help share micro-spacing.',
  });
  const microField = microFieldResult.element;
  micro.append(microButton, microField);
  return {
    destroy() {
      for (const node of insertedOverview) node.remove();
      microButton.remove();
      microField.remove();
    },
  };
}
