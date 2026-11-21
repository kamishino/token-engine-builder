import assert from 'node:assert/strict';
import test from 'node:test';
import { readKamiUiResources, renderKamiTemplate } from '../src/shared/ui.ts';

test('readKamiUiResources loads templates, presentation and vendored bytes', () => {
  const resources = readKamiUiResources();
  assert.ok(resources.componentsHtml.includes('id="kami-ui-button"'));
  assert.ok(resources.componentsHtml.includes('id="kami-ui-field-text"'));
  assert.ok(resources.componentsHtml.includes('id="kami-ui-tab-panel"'));
  assert.ok(resources.presentationCss.includes('.kami-ui'));
  for (const file of ['basecoat.cdn.min.css', 'basecoat.min.js', 'sidebar.min.js', 'tabs.min.js']) {
    assert.ok(resources.vendor[file] && resources.vendor[file].length > 0, file);
  }
});

test('readKamiUiResources fails with the missing path', () => {
  assert.throws(
    () => readKamiUiResources('/nonexistent-kami-ui-root'),
    /shared UI resource missing/,
  );
});

test('renderKamiTemplate escapes text and passes trusted fragments', () => {
  const out = renderKamiTemplate(
    '<h1>{{text:title}}</h1><div>{{html:body}}</div>',
    {
      title: 'A <b>bold</b> & "quoted"',
    },
    { body: '<p>trusted</p>' },
  );
  assert.equal(
    out,
    '<h1>A &lt;b&gt;bold&lt;/b&gt; &amp; &quot;quoted&quot;</h1><div><p>trusted</p></div>',
  );
});

test('renderKamiTemplate throws naming unknown markers', () => {
  assert.throws(
    () => renderKamiTemplate('{{text:missing}}', {}),
    /shared UI template marker missing/,
  );
  assert.throws(
    () => renderKamiTemplate('{{html:missing}}', {}, {}),
    /shared UI template marker missing/,
  );
  assert.throws(() => renderKamiTemplate('{{bogus:x}}', {}, {}), /\{\{bogus:x\}\}/);
});
