import { createUiButton, createUiField } from '../ui/dom.js';
import foundationHtml from './pages/foundation.html?raw';

export interface ProjectView {
  destroy(): void;
}

let mountSequence = 0;

function requireTemplate(templates: Map<string, HTMLTemplateElement>, id: string): HTMLTemplateElement {
  const found = templates.get(id);
  if (!found) throw new Error(`foundation project is missing template #${id}`);
  return found;
}

function requireElement<T extends Element>(parent: ParentNode, selector: string): T {
  const found = parent.querySelector<T>(selector);
  if (!found) throw new Error(`foundation project is missing ${selector}`);
  return found;
}

function parseFoundation(doc: Document): Map<string, HTMLTemplateElement> {
  const host = doc.createElement('div');
  host.innerHTML = foundationHtml;
  const byId = new Map<string, HTMLTemplateElement>();
  for (const template of host.querySelectorAll('template[id]')) {
    if (template instanceof HTMLTemplateElement) byId.set(template.id, template);
  }
  return byId;
}

function bindFoundationDemo(doc: Document, section: HTMLElement, prefix: string): void {
  const id = `${prefix}-${++mountSequence}`;
  section.id = `${id}-section`;
  const heading = requireElement<HTMLElement>(section, 'h2, h1');
  heading.id = `${id}-heading`;
  heading.textContent = heading.tagName === 'H1' ? 'Foundations preview' : 'Foundations demo';
  if (section.tagName === 'SECTION') section.setAttribute('aria-labelledby', `${id}-heading`);
  const pressed = { value: false };
  const button = createUiButton(doc, { label: 'Save', variant: 'primary' }) as HTMLButtonElement;
  button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', () => {
    pressed.value = !pressed.value;
    button.setAttribute('aria-pressed', String(pressed.value));
    const label = requireElement<HTMLElement>(button, '[data-ui-part="label"]');
    label.textContent = pressed.value ? 'Saved' : 'Save';
  });
  const buttonHost = requireElement<HTMLElement>(section, '[data-foundation="button"]');
  buttonHost.replaceWith(button);
  const fieldHost = requireElement<HTMLElement>(section, '[data-foundation="field"]');
  fieldHost.replaceWith(
    createUiField(doc, {
      id: `${id}-field`,
      label: 'Foundation field',
      help: 'A shared control with local state only.',
    }).element as HTMLElement,
  );
}

export function mountCatalog(root: HTMLElement): ProjectView {
  if (!root || typeof root.replaceChildren !== 'function') {
    throw new Error('mountCatalog requires an HTMLElement root (#project-catalog)');
  }
  const doc = root.ownerDocument ?? document;
  const templates = parseFoundation(doc);
  const catalogTemplate = requireTemplate(templates, 'foundation-catalog');
  const section = (catalogTemplate.content.cloneNode(true) as DocumentFragment).firstElementChild;
  if (!(section instanceof HTMLElement)) throw new Error('foundation-catalog has no element');
  bindFoundationDemo(doc, section, 'foundations-demo');
  root.replaceChildren(section);
  return {
    destroy() {
      section.remove();
    },
  };
}

export function renderPreview(root: HTMLElement): ProjectView {
  if (!root || typeof root.replaceChildren !== 'function') {
    throw new Error('renderPreview requires an HTMLElement root (#preview-root)');
  }
  const doc = root.ownerDocument ?? document;
  const templates = parseFoundation(doc);
  const previewTemplate = requireTemplate(templates, 'foundation-preview');
  const main = (previewTemplate.content.cloneNode(true) as DocumentFragment).firstElementChild;
  if (!(main instanceof HTMLElement)) throw new Error('foundation-preview has no element');
  bindFoundationDemo(doc, main, 'preview-foundation');
  root.replaceChildren(main);
  return {
    destroy() {
      main.remove();
    },
  };
}
