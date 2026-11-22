import { createUiButton, createUiField } from '../../../ui/dom.js';
import foundationHtml from '../../pages/foundation.html?raw';

let mountSequence = 0;

function requireElement<T extends Element>(parent: ParentNode, selector: string): T {
  const found = parent.querySelector<T>(selector);
  if (!found) throw new Error(`foundation project is missing ${selector}`);
  return found;
}

function cloneTemplate(doc: Document, id: string): HTMLElement {
  const host = doc.createElement('div');
  host.innerHTML = foundationHtml;
  const template = host.querySelector(`template#${id}`);
  if (!(template instanceof HTMLTemplateElement)) {
    throw new Error(`foundation project is missing template #${id}`);
  }
  const element = (template.content.cloneNode(true) as DocumentFragment).firstElementChild;
  if (!(element instanceof HTMLElement)) throw new Error(`${id} has no element`);
  return element;
}

/**
 * The neutral starter component: one shared button and one shared field with
 * local state only. `catalog` returns a catalog section, `preview` a page.
 */
export function createFoundationDemo(doc: Document, kind: 'catalog' | 'preview'): HTMLElement {
  const section = cloneTemplate(doc, kind === 'catalog' ? 'foundation-catalog' : 'foundation-preview');
  const prefix = kind === 'catalog' ? 'foundations-demo' : 'preview-foundation';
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
  requireElement<HTMLElement>(section, '[data-foundation="button"]').replaceWith(button);
  requireElement<HTMLElement>(section, '[data-foundation="field"]').replaceWith(
    createUiField(doc, {
      id: `${id}-field`,
      label: 'Foundation field',
      help: 'A shared control with local state only.',
    }).element as HTMLElement,
  );
  return section;
}
