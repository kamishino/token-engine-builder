import { createUiButton, createUiField } from '../ui/dom.js';
import foundationHtml from '../pages/foundation.html?raw';

let mountSequence = 0;

function parseFoundation(doc) {
  const host = doc.createElement('div');
  host.innerHTML = foundationHtml;
  const byId = new Map();
  for (const template of host.querySelectorAll('template[id]')) {
    byId.set(template.id, template);
  }
  return byId;
}

function bindFoundationDemo(doc, section, prefix) {
  const id = `${prefix}-${++mountSequence}`;
  section.id = `${id}-section`;
  const heading = section.querySelector('h2, h1');
  heading.id = `${id}-heading`;
  heading.textContent = heading.tagName === 'H1' ? 'Foundations preview' : 'Foundations demo';
  if (section.tagName === 'SECTION') section.setAttribute('aria-labelledby', `${id}-heading`);
  const pressed = { value: false };
  const button = createUiButton(doc, { label: 'Save', variant: 'primary' });
  button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', () => {
    pressed.value = !pressed.value;
    button.setAttribute('aria-pressed', String(pressed.value));
    button.querySelector('[data-ui-part="label"]').textContent = pressed.value ? 'Saved' : 'Save';
  });
  section.querySelector('[data-foundation="button"]').replaceWith(button);
  section.querySelector('[data-foundation="field"]').replaceWith(
    createUiField(doc, {
      id: `${id}-field`,
      label: 'Foundation field',
      help: 'A shared control with local state only.',
    }).element,
  );
}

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
  const templates = parseFoundation(doc);
  const catalogTemplate = templates.get('foundation-catalog');
  if (!catalogTemplate) throw new Error('foundation project is missing template #foundation-catalog');
  const section = catalogTemplate.content.cloneNode(true).firstElementChild;
  bindFoundationDemo(doc, section, 'foundations-demo');
  root.replaceChildren(section);
  return {
    destroy() {
      section.remove();
    },
  };
}

export function renderPreview(root) {
  if (!root || typeof root.replaceChildren !== 'function') {
    throw new Error('renderPreview requires an HTMLElement root (#preview-root)');
  }
  const doc = root.ownerDocument ?? document;
  const templates = parseFoundation(doc);
  const previewTemplate = templates.get('foundation-preview');
  if (!previewTemplate) throw new Error('foundation project is missing template #foundation-preview');
  const main = previewTemplate.content.cloneNode(true).firstElementChild;
  bindFoundationDemo(doc, main, 'preview-foundation');
  root.replaceChildren(main);
  return {
    destroy() {
      main.remove();
    },
  };
}
