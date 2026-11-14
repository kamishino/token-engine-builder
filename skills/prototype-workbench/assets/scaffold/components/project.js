import { createFormControl, renderButton } from './foundations.js';

export const typeAliases = {
  small: 'body-sm',
  lead: 'body-lg',
  title: 'h2',
  heading: 'h3',
  price: 'body-lg',
  'card-title': 'body',
};

let mountSequence = 0;

function mountFoundationsDemo(doc, host) {
  const id = `foundations-demo-${++mountSequence}`;
  const section = doc.createElement('section');
  section.id = `${id}-section`;
  section.className = 'chapter';
  section.dataset.catalogSection = '';
  section.setAttribute('aria-labelledby', `${id}-heading`);
  const heading = doc.createElement('h2');
  heading.id = `${id}-heading`;
  heading.className = 'section-heading';
  heading.tabIndex = -1;
  heading.textContent = 'Foundations demo';
  const note = doc.createElement('p');
  note.className = 'section-note';
  note.textContent = 'Shared foundation controls in a project-owned specimen.';
  const buttonHost = doc.createElement('div');
  const fieldHost = doc.createElement('div');
  renderButton(buttonHost);
  fieldHost.append(
    createFormControl({
      id: `${id}-field`,
      label: 'Foundation field',
      help: 'A shared control with local state only.',
    }),
  );
  section.append(heading, note, buttonHost, fieldHost);
  host.replaceChildren(section);
  return {
    destroy() {
      section.remove();
    },
  };
}

export function mountCatalog(root) {
  if (!root || typeof root.replaceChildren !== 'function') {
    throw new Error('mountCatalog requires an HTMLElement root (#project-catalog)');
  }
  const owned = mountFoundationsDemo(root.ownerDocument ?? document, root);
  return {
    destroy() {
      owned.destroy();
    },
  };
}

export function renderPreview(root) {
  if (!root || typeof root.replaceChildren !== 'function') {
    throw new Error('renderPreview requires an HTMLElement root (#preview-root)');
  }
  const doc = root.ownerDocument ?? document;
  const heading = doc.createElement('h1');
  heading.className = 'sample-h1';
  heading.textContent = 'Foundations preview';
  const note = doc.createElement('p');
  note.className = 'sample-body';
  note.textContent = 'Shared foundation controls. This is not a completed consumer design.';
  const host = doc.createElement('div');
  renderButton(host);
  const fieldHost = doc.createElement('div');
  fieldHost.append(
    createFormControl({
      id: `preview-foundation-field-${++mountSequence}`,
      label: 'Preview field',
      help: 'Local state only; nothing is sent or stored.',
    }),
  );
  const main = doc.createElement('main');
  main.className = 'page-grid';
  main.dataset.pageGrid = '';
  main.append(heading, note, host, fieldHost);
  root.replaceChildren(main);
  return {
    destroy() {
      main.remove();
    },
  };
}
