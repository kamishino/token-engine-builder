/* global document: readonly, window: readonly, getComputedStyle: readonly */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const uiDir = join(repoRoot, 'src', 'shared', 'templates', 'kami-ui');

/**
 * The factory imports its templates with `?raw`, which only a bundler
 * resolves. For a browser proof, substitute that one import with the real
 * file contents and expose the same exports on the page.
 */
function browserFactorySource() {
  const components = readFileSync(join(uiDir, 'components.html'), 'utf8');
  const dom = readFileSync(join(uiDir, 'dom.js'), 'utf8');
  return dom
    .replace(
      "import componentsHtml from './components.html?raw';",
      `const componentsHtml = ${JSON.stringify(components)};`,
    )
    .replace('export function createUiButton', 'function createUiButton')
    .replace('export function createUiField', 'function createUiField')
    .concat('\nwindow.__kamiUi = { createUiButton, createUiField };\n');
}

function fixtureHtml() {
  const css = readFileSync(join(uiDir, 'presentation.css'), 'utf8');
  return `<!doctype html><html><head><style>
    :root {
      --kami-ui-canvas: #ffffff; --kami-ui-surface: #f8fafc; --kami-ui-ink: #111827;
      --kami-ui-muted: #4b5563; --kami-ui-border: #d1d5db; --kami-ui-action: #1d4ed8;
      --kami-ui-action-ink: #ffffff; --kami-ui-error: #b91c1c; --kami-ui-focus: #1d4ed8;
      --kami-ui-radius: 6px; --kami-ui-space: 4px;
    }
    ${css}
  </style></head>
  <body><main class="kami-ui" id="host"></main></body></html>`;
}

async function openPage() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1024, height: 800 } });
  await page.setContent(fixtureHtml());
  await page.addScriptTag({ content: browserFactorySource(), type: 'module' });
  await page.waitForFunction(() => Boolean(window.__kamiUi));
  return { browser, page };
}

test('shared buttons expose every declared variant with native behavior', async (t) => {
  const { browser, page } = await openPage();
  t.after(() => browser.close());
  const states = await page.evaluate(() => {
    const host = document.getElementById('host');
    const out = {};
    for (const variant of ['primary', 'secondary', 'inverted', 'outlined', 'ghost', 'danger']) {
      const button = window.__kamiUi.createUiButton(document, { label: `Act ${variant}`, variant });
      host.appendChild(button);
      const style = getComputedStyle(button);
      out[variant] = {
        tag: button.tagName,
        type: button.type,
        text: button.textContent.trim(),
        height: style.minHeight,
        background: style.backgroundColor,
        color: style.color,
      };
    }
    let threw = false;
    try {
      window.__kamiUi.createUiButton(document, { label: 'x', variant: 'nope' });
    } catch {
      threw = true;
    }
    return { out, threw };
  });
  for (const variant of ['primary', 'secondary', 'inverted', 'outlined', 'ghost', 'danger']) {
    const s = states.out[variant];
    assert.equal(s.tag, 'BUTTON');
    assert.equal(s.type, 'button');
    assert.equal(s.text, `Act ${variant}`);
    assert.equal(s.height, '44px', `${variant} meets the control target`);
  }
  assert.notEqual(states.out.primary.background, states.out.secondary.background);
  assert.notEqual(states.out.danger.background, states.out.primary.background);
  assert.ok(states.threw, 'unknown variants fail loudly');
  // Native click/disabled behavior is untouched by the factory.
  const native = await page.evaluate(() => {
    const host = document.getElementById('host');
    const button = window.__kamiUi.createUiButton(document, { label: 'Press' });
    let clicks = 0;
    button.addEventListener('click', () => {
      clicks += 1;
    });
    host.appendChild(button);
    button.click();
    button.disabled = true;
    button.click();
    return { clicks, disabled: button.disabled };
  });
  assert.deepEqual(native, { clicks: 1, disabled: true });
});

test('shared fields wire labels, help, errors and native states', async (t) => {
  const { browser, page } = await openPage();
  t.after(() => browser.close());
  const wired = await page.evaluate(() => {
    const host = document.getElementById('host');
    const result = window.__kamiUi.createUiField(document, {
      id: 'email-field',
      label: 'Email',
      type: 'email',
      required: true,
      help: 'We reply within a day.',
    });
    host.appendChild(result.element);
    const label = result.element.querySelector('label');
    result.error.textContent = 'Enter an email with an @';
    result.error.hidden = false;
    result.control.setAttribute('aria-invalid', 'true');
    const errorStyle = getComputedStyle(result.error);
    return {
      labelFor: label.getAttribute('for'),
      controlId: result.control.id,
      controlType: result.control.type,
      required: result.control.required,
      describedBy: result.control.getAttribute('aria-describedby'),
      helpId: result.help.id,
      errorId: result.error.id,
      errorColor: errorStyle.color,
      borderColor: getComputedStyle(result.element.querySelector('input')).borderColor,
    };
  });
  assert.equal(wired.labelFor, wired.controlId);
  assert.equal(wired.controlType, 'email');
  assert.equal(wired.required, true);
  assert.equal(wired.describedBy, `${wired.helpId} ${wired.errorId}`);
  assert.equal(wired.errorId, 'email-field-error');
  assert.notEqual(wired.errorColor, wired.borderColor, 'error state is visible, not silent');

  const group = await page.evaluate(() => {
    const host = document.getElementById('host');
    const result = window.__kamiUi.createUiField(document, {
      id: 'slot-group',
      label: 'Time slot',
      type: 'radio',
      options: ['09:00', '10:30'],
    });
    host.appendChild(result.element);
    return {
      controlTag: result.control.tagName,
      legend: result.element.querySelector('legend')?.textContent,
      ids: [...result.element.querySelectorAll('input')].map((i) => i.id),
      names: [...new Set([...result.element.querySelectorAll('input')].map((i) => i.name))],
    };
  });
  assert.equal(group.controlTag, 'FIELDSET');
  assert.equal(group.legend, 'Time slot');
  assert.deepEqual(group.ids, ['slot-group-0', 'slot-group-1']);
  assert.deepEqual(group.names, ['slot-group']);

  const numeric = await page.evaluate(() => {
    const result = window.__kamiUi.createUiField(document, {
      id: 'radius',
      label: 'Corner radius',
      type: 'number',
      min: 0,
      max: 12,
      step: 1,
      value: 6,
    });
    document.getElementById('host').appendChild(result.element);
    return { value: result.control.value, min: result.control.min, max: result.control.max };
  });
  assert.deepEqual(numeric, { value: '6', min: '0', max: '12' });

  await assert.rejects(async () => {
    await page.evaluate(() => {
      window.__kamiUi.createUiField(document, { id: '', label: 'x' });
    });
  });
});
