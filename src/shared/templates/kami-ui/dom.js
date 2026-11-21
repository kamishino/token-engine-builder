/**
 * Shared Kami surface factory: clones inert templates from
 * `components.html` and binds caller-supplied data. No click handlers,
 * validation decisions, global listeners or workflow state live here.
 * Parse and cache the template set once per owner document, then clone it.
 */
import componentsHtml from './components.html?raw';

const VARIANTS = ['primary', 'secondary', 'inverted', 'outlined', 'ghost', 'danger'];
const FIELD_KINDS = [
  'text',
  'email',
  'password',
  'number',
  'file',
  'textarea',
  'select',
  'checkbox',
  'radio',
];

const templateCache = new WeakMap();

function templateSet(doc) {
  let cached = templateCache.get(doc);
  if (cached) return cached;
  const host = doc.createElement('div');
  host.innerHTML = componentsHtml;
  const byId = new Map();
  for (const template of host.querySelectorAll('template[id]')) {
    byId.set(template.id, template);
  }
  cached = { byId };
  templateCache.set(doc, cached);
  return cached;
}

function requireTemplate(doc, id) {
  const found = templateSet(doc).byId.get(id);
  if (!found) throw new Error(`shared UI template missing: ${id}`);
  return found;
}

function part(root, name) {
  const found = root.querySelector(`[data-ui-part="${name}"]`);
  if (!found) throw new Error(`shared UI hook missing: [data-ui-part="${name}"]`);
  return found;
}

/**
 * Render a native button. The label is caller data, bound as text.
 * No click behavior is attached: the owner binds its own handler.
 *
 * @param {Document} doc
 * @param {{ label: string, variant?: 'primary' | 'secondary' | 'inverted' | 'outlined' | 'ghost' | 'danger', type?: 'button' | 'submit' | 'reset' }} [options]
 * @returns {HTMLButtonElement}
 */
export function createUiButton(doc, { label, variant = 'primary', type = 'button' } = {}) {
  if (!VARIANTS.includes(variant)) throw new Error(`unknown button variant: ${variant}`);
  if (typeof label !== 'string' || label === '') {
    throw new Error('createUiButton requires a non-empty label');
  }
  const button = requireTemplate(doc, 'kami-ui-button').content.cloneNode(true).firstElementChild;
  button.type = type;
  button.dataset.kamiVariant = variant;
  part(button, 'label').textContent = label;
  return button;
}

function setDescribedBy(control, id, help) {
  const described = `${help ? `${id}-help ` : ''}${id}-error`;
  control.setAttribute('aria-describedby', described);
}

/**
 * Render a labeled native control with help/error wiring. Returns
 * `{ element, control, help, error }`; `control` is the fieldset for a
 * radio group and the native control otherwise.
 *
 * @param {Document} doc
 * @param {{
 *   id: string,
 *   label: string,
 *   type?: 'text' | 'email' | 'password' | 'number' | 'file' | 'textarea' | 'select' | 'checkbox' | 'radio',
 *   help?: string,
 *   required?: boolean,
 *   disabled?: boolean,
 *   readOnly?: boolean,
 *   options?: Array<string | { value: string, label: string }>,
 *   value?: string,
 *   min?: number | string,
 *   max?: number | string,
 *   step?: number | string,
 *   accept?: string,
 * }} [options]
 * @returns {{ element: HTMLElement, control: HTMLElement, help: HTMLElement, error: HTMLElement }}
 */
export function createUiField(
  doc,
  {
    id,
    label,
    type = 'text',
    help = '',
    required = false,
    disabled = false,
    readOnly = false,
    options = [],
    value,
    min,
    max,
    step,
    accept,
  } = {},
) {
  if (!FIELD_KINDS.includes(type)) throw new Error(`unsupported field kind: ${type}`);
  if (!id || !label) throw new Error('fields require a caller-supplied id and visible label');
  const element = requireTemplate(doc, `kami-ui-field-${type}`).content.cloneNode(
    true,
  ).firstElementChild;
  element.id = `${id}-field`;
  const labelNode = part(element, 'label');
  labelNode.textContent = `${label}${required ? ' (required)' : ''}`;
  if (labelNode.tagName !== 'LEGEND') labelNode.htmlFor = id;
  const helpNode = part(element, 'help');
  if (help) {
    helpNode.id = `${id}-help`;
    helpNode.textContent = help;
    helpNode.hidden = false;
  }
  const errorNode = part(element, 'error');
  errorNode.id = `${id}-error`;

  if (type === 'radio') {
    const choices = part(element, 'choices');
    const groupName = id;
    options.forEach((option, index) => {
      const rowValue = typeof option === 'string' ? option : option.value;
      const rowLabel = typeof option === 'string' ? option : option.label;
      const row = requireTemplate(doc, 'kami-ui-choice').content.cloneNode(true).firstElementChild;
      const input = part(row, 'control');
      input.type = 'radio';
      input.name = groupName;
      input.id = `${id}-${index}`;
      input.value = rowValue;
      input.required = required;
      input.disabled = disabled;
      setDescribedBy(input, id, help);
      const rowLabelNode = part(row, 'label');
      rowLabelNode.htmlFor = input.id;
      rowLabelNode.textContent = rowLabel;
      choices.append(row);
    });
    return { element, control: element, help: helpNode, error: errorNode };
  }

  const control = part(element, 'control');
  control.id = id;
  control.name = id;
  control.required = required;
  control.disabled = disabled;
  setDescribedBy(control, id, help);
  if (['text', 'email', 'password', 'textarea'].includes(type)) control.readOnly = readOnly;
  if (value !== undefined) control.value = value;
  if (min !== undefined) control.min = String(min);
  if (max !== undefined) control.max = String(max);
  if (step !== undefined) control.step = String(step);
  if (accept !== undefined && type === 'file') control.accept = accept;
  if (type === 'select') {
    for (const option of options) {
      const item = doc.createElement('option');
      item.value = typeof option === 'string' ? option : option.value;
      item.textContent = typeof option === 'string' ? option : option.label;
      control.append(item);
    }
  }
  return { element, control, help: helpNode, error: errorNode };
}
