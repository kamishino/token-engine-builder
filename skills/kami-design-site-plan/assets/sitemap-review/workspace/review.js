/* Sitemap review workspace: org-chart hierarchy, page-type schematics,
 * appearance controls with explicit save, offline downloads and import.
 * No user data is written with innerHTML; dynamic text uses DOM APIs. */
(function () {
  'use strict';

  var presentationEl = document.getElementById('sitemap-presentation');
  var PRESENTATION = {};
  try {
    PRESENTATION = presentationEl ? JSON.parse(presentationEl.textContent || '{}') : {};
  } catch {
    PRESENTATION = {};
  }
  var mode = window.__sitemapMode === 'live' ? 'live' : 'snapshot';
  var plan = PRESENTATION.plan || { title: 'Untitled', entry: '', pages: [], flows: [], trialPageIds: [] };
  var selectedStyle = PRESENTATION.selectedStyle || 'neutral-light';
  var shells = PRESENTATION.styles || {};
  var commonPatterns = PRESENTATION.commonPatterns || { patterns: [] };
  var reviewRevision = PRESENTATION.reviewRevision || '';
  var planRevision = PRESENTATION.planRevision || '';
  var sourceRef = PRESENTATION.sourceRef || '';
  var tokenMeta = PRESENTATION.tokenMeta || { editable: [] };

  var state = {
    view: 'sitemap',
    page: null,
    flow: null,
    type: null,
    collapsed: {},
    draft: null,
    dirty: false,
    conflict: null,
    sessionToken: null,
    banner: null,
  };

  function ownDraft() {
    if (!state.draft) {
      state.draft = {
        baseRevision: reviewRevision,
        selectedStyle: selectedStyle,
        tokenValues: {},
        pageTypes: JSON.parse(JSON.stringify(PRESENTATION.pageTypes || { schemaVersion: 1, templates: [] })),
      };
      var styles = PRESENTATION.styleTokens || null;
      if (styles) state.draft.tokenValues = JSON.parse(JSON.stringify(styles));
    }
    return state.draft;
  }

  function markDirty() {
    state.dirty = true;
    renderStatus();
    var badge = document.getElementById('draft-state');
    if (badge) badge.hidden = false;
  }

  function el(tag, attrs, text) {
    var node = document.createElement(tag);
    if (attrs) {
      for (var key in attrs) {
        if (key === 'class') node.className = attrs[key];
        else if (key.slice(0, 5) === 'aria-' || key === 'role' || key === 'id' || key === 'href' || key === 'hidden' || key === 'for' || key === 'value' || key === 'type' || key === 'min' || key === 'max' || key === 'step') {
          if (attrs[key] === true) node.setAttribute(key, '');
          else if (attrs[key] !== false && attrs[key] != null) node.setAttribute(key, attrs[key]);
        } else {
          node.setAttribute(key, attrs[key]);
        }
      }
    }
    if (text != null) node.textContent = text;
    return node;
  }

  function byId(id) {
    return document.getElementById(id);
  }

  function pageById(id) {
    for (var i = 0; i < plan.pages.length; i++) {
      if (plan.pages[i].id === id) return plan.pages[i];
    }
    return null;
  }

  function childrenOf(id) {
    return plan.pages.filter(function (p) { return p.parentId === id; });
  }

  function roots() {
    return plan.pages.filter(function (p) { return p.parentId === undefined; });
  }

  function flowsForPage(id) {
    return plan.flows.filter(function (f) { return f.pageIds.indexOf(id) !== -1; }).map(function (f) { return f.label; });
  }

  function setBanner(text) {
    var banner = byId('live-banner');
    state.banner = text;
    if (!banner) return;
    if (!text) {
      banner.hidden = true;
      banner.textContent = '';
    } else {
      banner.textContent = text;
      banner.hidden = false;
    }
  }

  /* ---------- shell mounting ---------- */

  function shellTemplate() {
    var entry = shells[selectedStyle];
    return (entry && entry.template) || '<div data-review-slot="header"></div><div data-review-slot="navigation"></div><div data-review-slot="canvas"></div><div data-review-slot="inspector"></div><div data-review-slot="status"></div>';
  }

  function mountShell() {
    var app = byId('app');
    var activeId = document.activeElement && document.activeElement.id;
    app.innerHTML = '';
    Array.prototype.forEach.call(document.querySelectorAll('body > header, body > main'), function (node) {
      node.remove();
    });
    var host = document.createElement('div');
    host.innerHTML = shellTemplate();
    while (host.firstChild) app.appendChild(host.firstChild);
    document.body.setAttribute('data-review-style', selectedStyle);
    renderHeader();
    renderNavigation();
    renderCanvas();
    renderInspector();
    renderStatus();
    if (state.dirty) {
      var badge = byId('draft-state');
      if (badge) badge.hidden = false;
    }
    if (state.banner) setBanner(state.banner);
    if (activeId) {
      var focus = byId(activeId);
      if (focus && focus.focus) focus.focus();
    }
  }

  function slot(name) {
    var found = document.querySelector('[data-review-slot="' + name + '"]');
    return found;
  }

  function renderHeader() {
    var header = slot('header');
    if (!header) return;
    header.innerHTML = '';
    header.appendChild(el('p', { class: 'eyebrow' }, mode === 'live' ? 'Live preview' : 'Review snapshot'));
    header.appendChild(el('h1', null, plan.title + ' — sitemap review'));
    var source = el('p', { class: 'source' });
    source.appendChild(document.createTextNode('Source plan: '));
    source.appendChild(el('code', null, sourceRef));
    source.appendChild(document.createTextNode(' · revision '));
    source.appendChild(el('code', null, planRevision));
    header.appendChild(source);
    header.appendChild(el('p', { class: 'disclaimer' }, 'Approval is recorded in the source plan; this view is not approval evidence.'));
  }

  function renderNavigation() {
    var nav = slot('navigation');
    if (!nav) return;
    nav.innerHTML = '';
    var tabs = el('div', { class: 'tabs', role: 'tablist' });
    [['sitemap', 'Sitemap'], ['types', 'Page types'], ['journeys', 'Journeys']].forEach(function (tab) {
      var button = el('button', { role: 'tab', 'aria-selected': state.view === tab[0] ? 'true' : 'false', id: 'tab-' + tab[0] }, tab[1]);
      button.addEventListener('click', function () {
        state.view = tab[0];
        syncHash();
        renderNavigation();
        renderCanvas();
      });
      tabs.appendChild(button);
    });
    nav.appendChild(tabs);
  }

  /* ---------- org chart ---------- */

  function pageMarkers(page) {
    var markers = [page.type];
    if (page.id === plan.entry) markers.push('entry');
    markers.push(page.required ? 'required' : 'optional');
    if (page.external !== undefined) markers.push('external boundary');
    if (plan.trialPageIds.indexOf(page.id) !== -1) markers.push('style trial');
    return markers.join(' · ');
  }

  function selectedFlow() {
    if (!state.flow) return null;
    for (var i = 0; i < plan.flows.length; i++) {
      if (plan.flows[i].id === state.flow) return plan.flows[i];
    }
    return null;
  }

  function highlightIds() {
    var flow = selectedFlow();
    if (!flow) return null;
    var set = {};
    flow.pageIds.forEach(function (id) { set[id] = true; });
    return set;
  }

  function renderNodeCard(page) {
    var link = el('a', { class: 'node', href: '#page=' + page.id, 'data-page': page.id }, null);
    if (page.external !== undefined) link.classList.add('is-external');
    if (!page.required) link.classList.add('is-optional');
    if (state.page === page.id) link.setAttribute('aria-current', 'true');
    var highlighted = highlightIds();
    if (highlighted && highlighted[page.id]) link.setAttribute('data-journey', 'true');
    link.appendChild(el('span', { class: 'node-label' }, page.label));
    link.appendChild(el('span', { class: 'node-id' }, page.id));
    link.appendChild(el('span', { class: 'badges' }, pageMarkers(page)));
    return link;
  }

  function renderTreeList(pages, listEl) {
    pages.forEach(function (page) {
      var item = el('li', { role: 'treeitem' });
      var row = el('div', { class: 'node-row' });
      row.appendChild(renderNodeCard(page));
      var kids = childrenOf(page.id);
      if (kids.length > 0) {
        var toggle = el('button', { class: 'collapse-toggle', 'aria-expanded': state.collapsed[page.id] ? 'false' : 'true' }, state.collapsed[page.id] ? 'Expand' : 'Collapse');
        toggle.addEventListener('click', function () {
          if (state.collapsed[page.id]) delete state.collapsed[page.id];
          else state.collapsed[page.id] = true;
          renderCanvas();
        });
        row.appendChild(toggle);
      }
      item.appendChild(row);
      if (kids.length > 0 && !state.collapsed[page.id]) {
        var group = el('ul', { role: 'group', class: 'children' });
        renderTreeList(kids, group);
        item.appendChild(group);
      }
      listEl.appendChild(item);
    });
  }

  function renderOrgChart(container) {
    var expandAll = el('button', { class: 'collapse-toggle' }, 'Expand all');
    expandAll.addEventListener('click', function () {
      state.collapsed = {};
      renderCanvas();
    });
    container.appendChild(expandAll);
    var forest = el('ul', { class: 'orgchart forest', role: 'tree', 'aria-label': 'Sitemap hierarchy', 'data-entry': plan.entry });
    renderTreeList(roots(), forest);
    container.appendChild(forest);
  }

  function summaryCounts() {
    var required = plan.pages.filter(function (p) { return p.required && p.external === undefined; });
    var types = {};
    required.forEach(function (p) { types[p.type] = true; });
    var external = plan.pages.filter(function (p) { return p.external !== undefined; });
    return [
      required.length + ' required internal destinations',
      Object.keys(types).length + ' required internal page types',
      external.length + ' external boundaries',
      plan.flows.length + ' journeys',
    ];
  }

  /* ---------- details and schematics ---------- */

  function draftTemplates() {
    if (state.draft) return state.draft.pageTypes;
    return PRESENTATION.pageTypes || { schemaVersion: 1, templates: [] };
  }

  function templateForType(type) {
    var docs = draftTemplates();
    for (var i = 0; i < docs.templates.length; i++) {
      if (docs.templates[i].type === type) return docs.templates[i];
    }
    return null;
  }

  var PATTERN_LOOKUP = {
    'home': 'landing', 'landing': 'landing',
    'listing': 'listing', 'index': 'listing', 'product listing': 'listing', 'service list': 'listing',
    'detail': 'detail', 'product detail': 'detail', 'service detail': 'detail',
    'checkout step': 'checkout',
    'about': 'about', 'contact': 'contact', 'support': 'support', 'article': 'article',
    'pricing': 'pricing', 'booking': 'booking', 'cart': 'cart', 'confirmation': 'confirmation',
  };

  function proposedTemplate(type) {
    var key = PATTERN_LOOKUP[String(type).toLowerCase().trim()];
    var library = (commonPatterns.patterns || []);
    for (var i = 0; i < library.length; i++) {
      if (library[i].id === key) {
        return { type: type, layout: library[i].layout, regions: JSON.parse(JSON.stringify(library[i].regions)), proposed: true };
      }
    }
    return {
      type: type,
      layout: 'stack',
      regions: [
        { id: 'navigation', kind: 'navigation', label: 'Navigation', note: '' },
        { id: 'main-information', kind: 'content', label: 'Main information', note: '' },
        { id: 'primary-action', kind: 'action', label: 'Primary action', note: '' },
        { id: 'footer', kind: 'footer', label: 'Footer', note: '' },
      ],
      proposed: true,
    };
  }

  function ensureProposed(type) {
    var existing = templateForType(type);
    if (existing) return { template: existing, proposed: false };
    var draft = ownDraft();
    var proposed = proposedTemplate(type);
    draft.pageTypes.templates.push({ type: proposed.type, layout: proposed.layout, regions: proposed.regions });
    markDirty();
    return { template: templateForType(type), proposed: true };
  }

  function renderDetails(container, page) {
    var detail = el('section', { class: 'detail' });
    detail.appendChild(el('h3', null, page.label));
    var dl = el('dl');
    function row(term, value) {
      dl.appendChild(el('dt', null, term));
      dl.appendChild(el('dd', null, value));
    }
    row('ID', page.id);
    row('Type', page.type);
    row('Status', (page.required ? 'required' : 'optional') + (page.external !== undefined ? ' · external boundary' : '') + (plan.trialPageIds.indexOf(page.id) !== -1 ? ' · style trial' : ''));
    row('Reason', page.reason);
    if (page.evidence !== undefined) row('Evidence', page.evidence);
    if (page.content !== undefined) row('Content', page.content);
    if (page.external !== undefined) row('Boundary', page.external);
    detail.appendChild(dl);
    var journeys = flowsForPage(page.id);
    detail.appendChild(el('p', null, 'In journeys: ' + (journeys.length > 0 ? journeys.join(', ') : 'none')));
    var open = el('button', { class: 'collapse-toggle' }, 'Open ' + page.type + ' schematic');
    open.addEventListener('click', function () {
      state.view = 'types';
      state.type = page.type;
      syncHash();
      renderNavigation();
      renderCanvas();
      renderInspector();
    });
    detail.appendChild(open);
    container.appendChild(detail);
  }

  function renderSchematic(container, type) {
    var resolved = ensureProposed(type);
    var template = resolved.template;
    var box = el('section', { class: 'schematic ' + (template.layout === 'split' ? 'split' : 'stack') });
    box.appendChild(el('h3', null, 'Schematic: ' + type));
    if (resolved.proposed) box.appendChild(el('p', null, 'Proposed schematic — save to keep it.'));
    if (template.regions.length === 0) {
      box.appendChild(el('p', null, 'No content regions'));
      container.appendChild(box);
      return;
    }
    var list = el('div', { class: 'regions' });
    template.regions.forEach(function (region, index) {
      var card = el('div', { class: 'region' });
      card.appendChild(el('span', { class: 'region-kind' }, region.kind));
      card.appendChild(el('span', { class: 'region-label' }, region.label));
      if (region.note) card.appendChild(el('span', { class: 'region-note' }, region.note));
      var actions = el('div', { class: 'region-actions' });
      function smallButton(label, fn) {
        var button = el('button', { class: 'collapse-toggle', type: 'button' }, label);
        button.addEventListener('click', fn);
        actions.appendChild(button);
      }
      smallButton('Rename', function () {
        var next = window.prompt('Region label', region.label);
        if (next == null) return;
        ownDraft();
        templateForType(type).regions[index].label = next;
        markDirty();
        renderCanvas();
        renderInspector();
      });
      smallButton('Edit note', function () {
        var next = window.prompt('Region note', region.note || '');
        if (next == null) return;
        ownDraft();
        templateForType(type).regions[index].note = next;
        markDirty();
        renderCanvas();
        renderInspector();
      });
      smallButton('Move up', function () {
        if (index === 0) return;
        ownDraft();
        var regions = templateForType(type).regions;
        var moved = regions.splice(index, 1)[0];
        regions.splice(index - 1, 0, moved);
        markDirty();
        renderCanvas();
        renderInspector();
      });
      smallButton('Move down', function () {
        ownDraft();
        var regions = templateForType(type).regions;
        if (index >= regions.length - 1) return;
        var moved = regions.splice(index, 1)[0];
        regions.splice(index + 1, 0, moved);
        markDirty();
        renderCanvas();
        renderInspector();
      });
      smallButton('Delete', function () {
        ownDraft();
        templateForType(type).regions.splice(index, 1);
        markDirty();
        renderCanvas();
        renderInspector();
      });
      card.appendChild(actions);
      list.appendChild(card);
    });
    box.appendChild(list);
    var add = el('button', { class: 'collapse-toggle', type: 'button' }, 'Add region');
    add.addEventListener('click', function () {
      ownDraft();
      var regions = templateForType(type).regions;
      var next = 1;
      regions.forEach(function (r) {
        var match = /^region-(\d+)$/.exec(r.id);
        if (match && Number(match[1]) >= next) next = Number(match[1]) + 1;
      });
      regions.push({ id: 'region-' + next, kind: 'content', label: 'New region', note: '' });
      markDirty();
      renderCanvas();
      renderInspector();
    });
    box.appendChild(add);
    container.appendChild(box);
  }

  function renderTypeGallery(container) {
    var byType = {};
    plan.pages.forEach(function (p) {
      if (p.external !== undefined) return;
      (byType[p.type] = byType[p.type] || []).push(p);
    });
    var inPlan = el('section');
    inPlan.appendChild(el('h2', null, 'In plan'));
    var list = el('ul', { class: 'types' });
    Object.keys(byType).sort().forEach(function (type) {
      var pages = byType[type];
      var required = pages.filter(function (p) { return p.required; }).length;
      var item = el('li');
      var link = el('a', { href: '#type=' + window.encodeURIComponent(type) }, type);
      link.addEventListener('click', function (event) {
        event.preventDefault();
        state.type = type;
        syncHash();
        renderCanvas();
        renderInspector();
      });
      item.appendChild(link);
      item.appendChild(document.createTextNode(' — ' + pages.length + ' destination' + (pages.length === 1 ? '' : 's') + ' (' + required + ' required)'));
      list.appendChild(item);
    });
    inPlan.appendChild(list);
    container.appendChild(inPlan);

    var gallery = el('section');
    gallery.appendChild(el('h2', null, 'Common patterns'));
    gallery.appendChild(el('p', null, 'Patterns—not added to your sitemap.'));
    var patterns = el('ul', { class: 'types' });
    (commonPatterns.patterns || []).forEach(function (pattern) {
      var item = el('li');
      item.appendChild(el('strong', null, pattern.label + ' '));
      var use = el('button', { class: 'collapse-toggle', type: 'button' }, 'Use pattern');
      use.addEventListener('click', function () {
        if (!state.type) return;
        ownDraft();
        var docs = state.draft.pageTypes;
        for (var i = 0; i < docs.templates.length; i++) {
          if (docs.templates[i].type === state.type) {
            docs.templates[i] = {
              type: state.type,
              layout: pattern.layout,
              regions: JSON.parse(JSON.stringify(pattern.regions)),
            };
          }
        }
        markDirty();
        renderCanvas();
        renderInspector();
      });
      item.appendChild(use);
      patterns.appendChild(item);
    });
    gallery.appendChild(patterns);
    container.appendChild(gallery);
  }

  function renderJourneys(container) {
    if (plan.flows.length === 0) {
      container.appendChild(el('p', null, 'No journeys recorded.'));
      return;
    }
    var label = el('label', { class: 'flow-picker', for: 'flow-select' }, 'Journey');
    container.appendChild(label);
    var select = el('select', { id: 'flow-select' });
    plan.flows.forEach(function (flow) {
      var option = el('option', { value: flow.id }, flow.label);
      if (state.flow === flow.id) option.selected = true;
      select.appendChild(option);
    });
    select.addEventListener('change', function () {
      state.flow = select.value || null;
      syncHash();
      renderCanvas();
      renderInspector();
    });
    container.appendChild(select);
    plan.flows.forEach(function (flow) {
      if (state.flow && state.flow !== flow.id) return;
      var section = el('section', { class: 'flow', id: 'flow-' + flow.id });
      section.appendChild(el('h3', null, flow.label));
      section.appendChild(el('p', null, 'Goal: ' + (flow.goal || '—')));
      section.appendChild(el('p', null, 'Success: ' + flow.success));
      var steps = el('ol', { class: 'steps' });
      flow.pageIds.forEach(function (pageId, index) {
        var page = pageById(pageId);
        var item = el('li');
        item.appendChild(el('span', { class: 'step-num' }, String(index + 1)));
        item.appendChild(document.createTextNode(' '));
        var link = el('a', { href: '#page=' + pageId }, page ? page.label : pageId);
        item.appendChild(link);
        item.appendChild(document.createTextNode(' '));
        item.appendChild(el('span', { class: 'node-id' }, pageId));
        steps.appendChild(item);
      });
      section.appendChild(steps);
      if (flow.requiredStates && flow.requiredStates.length > 0) {
        section.appendChild(el('p', null, 'Blocking states: ' + flow.requiredStates.join('; ')));
      }
      if (flow.boundary !== undefined) section.appendChild(el('p', null, 'External boundary: ' + flow.boundary));
      container.appendChild(section);
    });
  }

  function renderCanvas() {
    var canvas = slot('canvas');
    if (!canvas) return;
    canvas.innerHTML = '';
    var counts = el('ul', { class: 'counts' });
    summaryCounts().forEach(function (text) { counts.appendChild(el('li', null, text)); });
    canvas.appendChild(counts);
    if (state.view === 'sitemap') {
      canvas.appendChild(el('h2', null, 'Sitemap'));
      renderOrgChart(canvas);
    } else if (state.view === 'types') {
      canvas.appendChild(el('h2', null, 'Page types'));
      renderTypeGallery(canvas);
      if (state.type) renderSchematic(canvas, state.type);
    } else {
      canvas.appendChild(el('h2', null, 'Journeys'));
      renderJourneys(canvas);
    }
  }

  function renderInspector() {
    var inspector = slot('inspector');
    if (!inspector) return;
    inspector.innerHTML = '';
    inspector.appendChild(el('h2', null, 'Details'));
    if (state.page) {
      var page = pageById(state.page);
      if (page) {
        renderDetails(inspector, page);
        return;
      }
    }
    if (state.type && state.view === 'types') {
      renderSchematic(inspector, state.type);
      return;
    }
    inspector.appendChild(el('p', null, 'Select a destination or journey.'));
  }

  /* ---------- appearance controls ---------- */

  function colorToInputs(value) {
    if (value && value.colorSpace === 'oklch' && Array.isArray(value.components)) return value.components.slice();
    return [0.5, 0.1, 180];
  }

  function serializeColor(components) {
    return 'oklch(' + (components[0] * 100).toFixed(2) + '% ' + components[1] + ' ' + components[2] + 'deg)';
  }

  function draftTokenDoc(style) {
    var draft = ownDraft();
    if (!draft.tokenValues[style]) {
      var saved = (PRESENTATION.styleTokens && PRESENTATION.styleTokens[style]) || {};
      draft.tokenValues[style] = JSON.parse(JSON.stringify(saved));
    }
    return draft.tokenValues[style];
  }

  function savedPrimitiveDoc(style) {
    var docs = PRESENTATION.styleTokens || {};
    return docs[style] || {};
  }

  function applyOverrides() {
    var cssNames = PRESENTATION.tokenCssNames || {};
    var existing = byId('draft-overrides');
    if (existing) existing.remove();
    if (!state.dirty) return;
    var rules = [];
    Object.keys(state.draft.tokenValues).forEach(function (style) {
      if (style !== selectedStyle) return;
      var doc = state.draft.tokenValues[style];
      Object.keys(doc).forEach(function (path) {
        var name = cssNames[path];
        var record = doc[path];
        if (!name || !record) return;
        var value = record.$value;
        if (record.$type === 'color' && value && value.colorSpace === 'oklch') {
          rules.push(name + ': ' + serializeColor(value.components) + ';');
        } else if (record.$type === 'dimension' && value && typeof value.value === 'number') {
          rules.push(name + ': ' + value.value + 'px;');
        } else if (record.$type === 'fontFamily' && Array.isArray(value)) {
          rules.push(name + ': ' + value.join(', ') + ';');
        }
      });
    });
    if (rules.length === 0) return;
    var styleEl = document.createElement('style');
    styleEl.id = 'draft-overrides';
    styleEl.textContent = ':root { ' + rules.join(' ') + ' }';
    document.head.appendChild(styleEl);
  }

  function renderAppearance(container) {
    var panel = el('section', { class: 'editor-panel' });
    panel.appendChild(el('h3', null, 'Appearance'));
    (tokenMeta.editable || []).forEach(function (spec) {
      var row = el('label', null, spec.path);
      var control;
      if (spec.kind === 'color') {
        control = el('div', null, null);
        ['L', 'C', 'H'].forEach(function (axis, index) {
          var input = el('input', { type: 'number', min: '0', max: index === 0 ? '1' : index === 1 ? '0.4' : '360', step: '0.01' });
          var doc = savedPrimitiveDoc(selectedStyle);
          var current = colorToInputs(doc[spec.path] && doc[spec.path].$value);
          input.value = current[index];
          input.setAttribute('aria-label', spec.path + ' ' + axis);
          input.addEventListener('input', function () {
            var draft = ownDraft();
            var values = colorToInputs((draft.tokenValues[selectedStyle] && draft.tokenValues[selectedStyle][spec.path] && draft.tokenValues[selectedStyle][spec.path].$value) || (savedPrimitiveDoc(selectedStyle)[spec.path] && savedPrimitiveDoc(selectedStyle)[spec.path].$value));
            values[index] = Number(input.value);
            var doc = draftTokenDoc(selectedStyle);
            doc[spec.path] = { $value: { colorSpace: 'oklch', components: values }, $type: 'color' };
            markDirty();
            applyOverrides();
          });
          control.appendChild(input);
        });
      } else if (spec.kind === 'dimension') {
        control = el('input', { type: 'number', min: String(spec.min || 0), max: String(spec.max || 100), step: '1' });
        var saved = savedPrimitiveDoc(selectedStyle);
        var current = (saved[spec.path] && saved[spec.path].$value && saved[spec.path].$value.value) || spec.min || 0;
        control.value = current;
        control.setAttribute('aria-label', spec.path);
        control.addEventListener('input', function () {
          ownDraft();
          var doc = draftTokenDoc(selectedStyle);
          doc[spec.path] = { $value: { value: Number(control.value), unit: 'px' }, $type: 'dimension' };
          markDirty();
          applyOverrides();
        });
      } else {
        control = el('select', null, null);
        (spec.choices || []).forEach(function (choice) {
          var option = el('option', { value: choice.join(',') }, choice.join(' + '));
          control.appendChild(option);
        });
        control.addEventListener('input', function () {
          ownDraft();
          var doc = draftTokenDoc(selectedStyle);
          doc[spec.path] = { $value: control.value.split(','), $type: 'fontFamily' };
          markDirty();
          applyOverrides();
        });
      }
      row.appendChild(control);
      panel.appendChild(row);
    });
    var styles = el('label', null, 'Style');
    var select = el('select', { id: 'style-select' });
    (PRESENTATION.reviewStyles || ['neutral-light']).forEach(function (id) {
      var option = el('option', { value: id }, id);
      if (id === selectedStyle) option.selected = true;
      select.appendChild(option);
    });
    select.addEventListener('change', function () {
      selectedStyle = select.value;
      ownDraft().selectedStyle = selectedStyle;
      markDirty();
      applyOverrides();
      mountShell();
    });
    styles.appendChild(select);
    panel.appendChild(styles);
    container.appendChild(panel);
  }

  function renderControls(container) {
    var badge = el('p', { class: 'draft-state', id: 'draft-state' }, 'Unsaved presentation changes');
    badge.hidden = !state.dirty;
    container.appendChild(badge);
    renderAppearance(container);
    var save = el('button', { class: 'collapse-toggle', type: 'button' }, 'Save');
    save.addEventListener('click', saveDraft);
    container.appendChild(save);
    var reset = el('button', { class: 'collapse-toggle', type: 'button' }, 'Reset');
    reset.addEventListener('click', function () {
      state.draft = null;
      state.dirty = false;
      applyOverrides();
      mountShell();
    });
    container.appendChild(reset);
    if (mode === 'live') {
      var exportButton = el('button', { class: 'collapse-toggle', type: 'button' }, 'Export snapshot');
      exportButton.addEventListener('click', exportSnapshot);
      container.appendChild(exportButton);
      var download = el('button', { class: 'collapse-toggle', type: 'button' }, 'Download presentation');
      download.addEventListener('click', function () { downloadPresentation(); });
      container.appendChild(download);
    } else {
      var downloadOffline = el('button', { class: 'collapse-toggle', type: 'button' }, 'Download presentation');
      downloadOffline.addEventListener('click', function () { downloadPresentation(); });
      container.appendChild(downloadOffline);
      var downloadHtml = el('button', { class: 'collapse-toggle', type: 'button' }, 'Download HTML');
      downloadHtml.addEventListener('click', function () { downloadHtmlFile(); });
      container.appendChild(downloadHtml);
    }
    var importLabel = el('label', null, 'Import presentation');
    var importInput = el('input', { type: 'file', id: 'import-presentation' });
    importInput.setAttribute('accept', 'application/json');
    importInput.addEventListener('change', importPresentation);
    importLabel.appendChild(importInput);
    container.appendChild(importLabel);
  }

  function renderStatus() {
    var status = slot('status');
    if (!status) return;
    status.innerHTML = '';
    var bar = el('p', { class: 'statusbar' });
    bar.appendChild(document.createTextNode('Plan ' + planRevision + ' · review ' + reviewRevision + ' · style ' + selectedStyle));
    status.appendChild(bar);
    renderControls(status);
  }

  /* ---------- persistence ---------- */

  function tokenEdits() {
    if (!state.draft) return [];
    var edits = [];
    Object.keys(state.draft.tokenValues).forEach(function (style) {
      var doc = state.draft.tokenValues[style];
      Object.keys(doc).forEach(function (path) {
        edits.push({ style: style, path: path, $type: doc[path].$type, $value: doc[path].$value });
      });
    });
    return edits;
  }

  function ensureSession() {
    if (state.sessionToken) return Promise.resolve(state.sessionToken);
    return window.fetch('session').then(function (response) {
      if (!response.ok) throw new Error('session unavailable');
      return response.json();
    }).then(function (data) {
      state.sessionToken = data.token;
      return state.sessionToken;
    });
  }

  function saveDraft() {
    if (mode !== 'live') return;
    ensureSession().then(function (token) {
      var body = {
        baseRevision: (state.draft && state.draft.baseRevision) || reviewRevision,
        selectedStyle: selectedStyle,
        tokenEdits: tokenEdits(),
        pageTypes: (state.draft && state.draft.pageTypes) || PRESENTATION.pageTypes,
      };
      return window.fetch('api/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Review-Token': token },
        body: JSON.stringify(body),
      }).then(function (response) {
        if (response.status === 409) {
          setBanner('Presentation changed elsewhere — reload to see the latest review, or keep editing.');
          state.conflict = true;
          return null;
        }
        if (!response.ok) throw new Error('save failed: ' + response.status);
        return response.json();
      });
    }).then(function (data) {
      if (!data) return;
      state.draft = null;
      state.dirty = false;
      applyOverrides();
      setBanner(null);
      window.location.reload();
    }).catch(function (error) {
      setBanner('Save failed: ' + (error && error.message ? error.message : String(error)));
    });
  }

  function exportSnapshot() {
    if (mode !== 'live') return;
    ensureSession().then(function (token) {
      return window.fetch('api/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Review-Token': token },
        body: '{}',
      }).then(function (response) {
        if (!response.ok) throw new Error('export failed: ' + response.status);
        return response.json();
      });
    }).then(function (data) {
      setBanner('Snapshot exported at revision ' + (data && data.reviewRevision ? data.reviewRevision : 'unknown'));
    }).catch(function (error) {
      setBanner('Export failed: ' + (error && error.message ? error.message : String(error)));
    });
  }

  function downloadBlob(name, text, kind) {
    var blob = new window.Blob([text], { type: kind });
    var url = window.URL.createObjectURL(blob);
    var anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = name;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(function () { window.URL.revokeObjectURL(url); }, 1000);
  }

  function downloadPresentation() {
    var payload = {
      kind: 'sitemap-review-presentation',
      schemaVersion: 1,
      baseRevision: (state.draft && state.draft.baseRevision) || reviewRevision,
      selectedStyle: selectedStyle,
      styles: (state.draft && state.draft.tokenValues) || {},
      pageTypes: (state.draft && state.draft.pageTypes) || PRESENTATION.pageTypes,
    };
    downloadBlob('sitemap-review-presentation.json', JSON.stringify(payload, null, 2), 'application/json');
  }

  function downloadHtmlFile() {
    var clone = document.documentElement.cloneNode(true);
    var data = clone.querySelector('#sitemap-presentation');
    if (data) {
      var payload = {
        plan: plan,
        planRevision: planRevision,
        reviewRevision: reviewRevision,
        sourceRef: sourceRef,
        mode: 'snapshot',
        selectedStyle: selectedStyle,
        styles: PRESENTATION.styles,
        commonPatterns: commonPatterns,
        tokenCssNames: PRESENTATION.tokenCssNames,
        reviewStyles: PRESENTATION.reviewStyles,
        tokenMeta: tokenMeta,
        pageTypes: {
          schemaVersion: 1,
          templates: (state.draft && state.draft.pageTypes && state.draft.pageTypes.templates) || ((PRESENTATION.pageTypes && PRESENTATION.pageTypes.templates) || []),
        },
        styleTokens: (state.draft && state.draft.tokenValues) || (PRESENTATION.styleTokens || {}),
      };
      data.textContent = JSON.stringify(payload).replace(/</g, '\\u003c');
    }
    var modeScript = clone.querySelector('#sitemap-mode');
    if (modeScript) modeScript.textContent = 'window.__sitemapMode="snapshot";';
    var override = clone.querySelector('#draft-overrides');
    if (!override && state.dirty) {
      var cssNames = PRESENTATION.tokenCssNames || {};
      var rules = [];
      Object.keys((state.draft && state.draft.tokenValues) || {}).forEach(function (style) {
        if (style !== selectedStyle) return;
        var doc = state.draft.tokenValues[style];
        Object.keys(doc).forEach(function (path) {
          var name = cssNames[path];
          var record = doc[path];
          if (!name || !record) return;
          if (record.$type === 'color') rules.push(name + ': ' + serializeColor(record.$value.components) + ';');
          else if (record.$type === 'dimension') rules.push(name + ': ' + record.$value.value + 'px;');
          else if (record.$type === 'fontFamily') rules.push(name + ': ' + record.$value.join(', ') + ';');
        });
      });
      if (rules.length > 0) {
        var styleEl = clone.ownerDocument.createElement('style');
        styleEl.textContent = ':root { ' + rules.join(' ') + ' }';
        clone.querySelector('head').appendChild(styleEl);
      }
    }
    downloadBlob(
      'sitemap-review-draft.html',
      '<!doctype html>\n' + clone.outerHTML,
      'text/html'
    );
  }

  function importPresentation(event) {
    var input = event.target;
    var file = input && input.files && input.files[0];
    if (!file) return;
    var reader = new window.FileReader();
    reader.onload = function () {
      try {
        var payload = JSON.parse(reader.result);
        validatePresentationPayload(payload);
        var draft = ownDraft();
        selectedStyle = payload.selectedStyle;
        draft.selectedStyle = selectedStyle;
        draft.tokenValues = payload.styles;
        draft.pageTypes = payload.pageTypes;
        if (payload.baseRevision !== reviewRevision && mode === 'live') {
          setBanner('Imported an older presentation draft — saving will conflict until reloaded.');
          state.conflict = true;
        }
        markDirty();
        applyOverrides();
        mountShell();
      } catch (error) {
        setBanner('Import failed: ' + (error && error.message ? error.message : String(error)));
      }
      input.value = '';
    };
    reader.readAsText(file);
  }

  function validatePresentationPayload(payload) {
    if (!payload || payload.kind !== 'sitemap-review-presentation' || payload.schemaVersion !== 1) {
      throw new Error('not a review presentation file');
    }
    if (typeof payload.baseRevision !== 'string' || !payload.baseRevision) throw new Error('import needs a baseRevision');
    if ((tokenMeta.styles || []).indexOf(payload.selectedStyle) === -1) throw new Error('import needs a known selectedStyle');
    var editable = {};
    (tokenMeta.editable || []).forEach(function (spec) { editable[spec.path] = spec; });
    if (typeof payload.styles !== 'object' || !payload.styles) throw new Error('import needs style token values');
    Object.keys(payload.styles).forEach(function (style) {
      if ((tokenMeta.styles || []).indexOf(style) === -1) throw new Error('import names an unknown style: ' + style);
      var doc = payload.styles[style];
      if (typeof doc !== 'object' || !doc) throw new Error('import needs token documents per style');
      Object.keys(doc).forEach(function (path) {
        var spec = editable[path];
        var record = doc[path];
        if (!spec || typeof record !== 'object' || !record) throw new Error('import edits an undeclared token: ' + path);
        checkImportedRecord(spec, record, path);
      });
    });
    var docs = payload.pageTypes;
    if (!docs || docs.schemaVersion !== 1 || !Array.isArray(docs.templates)) throw new Error('import needs a page-type document');
    var seen = {};
    docs.templates.forEach(function (template) {
      if (!template || typeof template.type !== 'string' || !template.type) throw new Error('import template needs a type');
      if (template.layout !== 'stack' && template.layout !== 'split') throw new Error('import template needs a layout');
      if (!Array.isArray(template.regions) || template.regions.length > 100) throw new Error('import template needs at most 100 regions');
      if (seen[template.type]) throw new Error('import has a duplicate type: ' + template.type);
      seen[template.type] = true;
      template.regions.forEach(function (region) {
        if (!region || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(region.id || '')) throw new Error('import region needs a kebab-case id');
        if (typeof region.label !== 'string' || !region.label || region.label.length > 200) throw new Error('import region needs a short label');
        if (typeof region.note !== 'string' || region.note.length > 1000) throw new Error('import region note is too long');
        if (['navigation', 'content', 'media', 'list', 'form', 'action', 'footer'].indexOf(region.kind) === -1) throw new Error('import region needs a known kind');
      });
    });
  }

  function checkImportedRecord(spec, record, path) {
    if (record.$type === 'color' && spec.kind === 'color') {
      var value = record.$value || {};
      var components = value.components;
      if (value.colorSpace !== 'oklch' || !Array.isArray(components) || components.length !== 3) throw new Error('import color needs OKLCH components: ' + path);
      var nums = components.map(Number);
      if (nums.some(function (n) { return !isFinite(n); })) throw new Error('import color needs finite components: ' + path);
      if (nums[0] < 0 || nums[0] > 1 || nums[1] < 0 || nums[1] > 0.4 || nums[2] < 0 || nums[2] > 360) throw new Error('import color out of range: ' + path);
      if (value.alpha !== undefined && value.alpha !== 1) throw new Error('import color must stay opaque: ' + path);
      return;
    }
    if (record.$type === 'dimension' && spec.kind === 'dimension') {
      var dim = record.$value || {};
      if (typeof dim.value !== 'number' || !isFinite(dim.value) || dim.unit !== 'px') throw new Error('import dimension needs a px value: ' + path);
      if (dim.value < (spec.min || 0) || dim.value > (spec.max == null ? dim.value : spec.max)) throw new Error('import dimension out of range: ' + path);
      return;
    }
    if (record.$type === 'fontFamily' && spec.kind === 'family') {
      var stack = record.$value;
      var ok = Array.isArray(stack) && (spec.choices || []).some(function (choice) {
        return choice.length === stack.length && choice.every(function (entry, index) { return stack[index] === entry; });
      });
      if (!ok) throw new Error('import family must be a curated stack: ' + path);
      return;
    }
    throw new Error('import token type mismatch: ' + path);
  }
  /* ---------- hash and live updates ---------- */

  function syncHash() {
    var params = new window.URLSearchParams();
    if (state.view && state.view !== 'sitemap') params.set('view', state.view);
    if (state.page) params.set('page', state.page);
    if (state.flow) params.set('flow', state.flow);
    if (state.type) params.set('type', state.type);
    var next = params.toString();
    window.location.hash = next ? '#' + next : '';
  }

  function applyHash() {
    var params = new window.URLSearchParams(window.location.hash.slice(1));
    var view = params.get('view');
    state.view = view === 'types' || view === 'journeys' ? view : 'sitemap';
    var page = params.get('page');
    var flow = params.get('flow');
    state.page = null;
    state.flow = null;
    if (page && pageById(page)) state.page = page;
    else if (page) {
      var entry = document.querySelector('[data-entry]');
      if (entry) state.page = entry.getAttribute('data-entry');
    }
    if (flow) {
      var found = selectedFlowById(flow);
      state.flow = found ? flow : null;
    }
    var type = params.get('type');
    state.type = type || null;
    renderNavigation();
    renderCanvas();
    renderInspector();
  }

  function selectedFlowById(id) {
    for (var i = 0; i < plan.flows.length; i++) {
      if (plan.flows[i].id === id) return plan.flows[i];
    }
    return null;
  }

  document.addEventListener('click', function (event) {
    var anchor = event.target && event.target.closest ? event.target.closest('a[href^="#"]') : null;
    if (!anchor) return;
    var href = anchor.getAttribute('href') || '';
    if (href.slice(0, 6) === '#page=') {
      state.page = href.slice(6);
      if (!pageById(state.page)) state.page = null;
      syncHash();
      renderCanvas();
      renderInspector();
      event.preventDefault();
      return;
    }
    if (href.slice(0, 6) === '#type=') {
      state.type = window.decodeURIComponent(href.slice(6));
      state.view = 'types';
      syncHash();
      renderNavigation();
      renderCanvas();
      renderInspector();
      event.preventDefault();
    }
  });

  window.addEventListener('hashchange', applyHash);

  if (mode === 'live' && typeof window.EventSource !== 'undefined') {
    var source;
    try {
      source = new window.EventSource('events');
    } catch {
      setBanner('Live updates unavailable: event stream failed to open.');
    }
    if (source) {
      source.addEventListener('review', function (event) {
        var data;
        try {
          data = JSON.parse(event.data);
        } catch {
          return;
        }
        if (data && data.error) {
          setBanner('Plan invalid — showing last valid review. ' + data.error);
          return;
        }
        if (data && data.revision && data.revision !== reviewRevision) {
          if (state.dirty) {
            setBanner('Presentation changed elsewhere — reload to see the latest review, or keep editing.');
            state.conflict = true;
            return;
          }
          window.location.reload();
          return;
        }
        if (!state.conflict) setBanner(null);
      });
      source.onerror = function () {
        setBanner('Live connection lost. The displayed review may be stale; reload to reconnect.');
      };
    }
  }

  mountShell();
  applyOverrides();
  applyHash();
})();
