/* Sitemap review workspace: semantic shell, vertical outline / horizontal map,
 * page-type schematics, appearance controls with explicit save, offline
 * downloads and import. No user data is written with innerHTML; dynamic
 * text uses DOM APIs. */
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

  /* ---------- hierarchy index (one model feeds both layouts) ---------- */

  var pageIndex = {};
  var childrenIndex = {};
  var rootPages = [];
  (function buildIndex() {
    var i, page;
    for (i = 0; i < plan.pages.length; i++) {
      page = plan.pages[i];
      pageIndex[page.id] = page;
    }
    for (i = 0; i < plan.pages.length; i++) {
      page = plan.pages[i];
      var key = page.parentId === undefined ? '' : page.parentId;
      if (!childrenIndex[key]) childrenIndex[key] = [];
      childrenIndex[key].push(page);
    }
    rootPages = childrenIndex[''] || [];
  })();

  var state = {
    view: 'sitemap',
    page: null,
    flow: null,
    type: null,
    region: null,
    orientation: 'vertical',
    collapsed: {},
    draft: null,
    dirty: false,
    conflict: null,
    sessionToken: null,
    banner: null,
    outcome: null,
    outcomeError: false,
    fieldErrors: {},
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

  function hasFieldErrors() {
    return Object.keys(state.fieldErrors).length > 0;
  }

  function setFieldError(key, message) {
    if (message) state.fieldErrors[key] = message;
    else delete state.fieldErrors[key];
    updateSaveAvailability();
    var slot = document.getElementById(key + '-error');
    if (slot) {
      slot.textContent = message || '';
      slot.hidden = !message;
    }
  }

  function updateSaveAvailability() {
    var save = document.getElementById('action-save');
    if (save) save.disabled = !state.dirty || hasFieldErrors();
    var exportButton = document.getElementById('action-export');
    if (exportButton) exportButton.disabled = state.dirty || hasFieldErrors();
    var reset = document.getElementById('action-reset');
    if (reset) reset.disabled = !state.dirty;
    var badge = document.getElementById('draft-state');
    if (badge) badge.hidden = !state.dirty;
  }

  function markDirty() {
    state.dirty = true;
    updateSaveAvailability();
  }

  function el(tag, attrs, text) {
    var node = document.createElement(tag);
    if (attrs) {
      for (var key in attrs) {
        if (key === 'class') node.className = attrs[key];
        else if (key.slice(0, 5) === 'aria-' || key === 'role' || key === 'id' || key === 'href' || key === 'hidden' || key === 'for' || key === 'value' || key === 'type' || key === 'min' || key === 'max' || key === 'step' || key === 'disabled' || key === 'open' || key === 'accept' || key === 'name' || key === 'tabindex' || key === 'rows') {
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
    return pageIndex[id] || null;
  }

  function childrenOf(id) {
    return childrenIndex[id === undefined ? '' : id] || [];
  }

  function roots() {
    return rootPages;
  }

  function flowsForPage(id) {
    return plan.flows.filter(function (f) { return f.pageIds.indexOf(id) !== -1; }).map(function (f) { return f.label; });
  }

  /* Selecting a page expands its ancestors; selection and collapse are
   * mutually exclusive so the selected node is never collapsed. */
  function selectPage(id) {
    var page = pageById(id);
    if (!page) return false;
    var chain = [];
    var current = page;
    while (current) {
      chain.push(current.id);
      current = current.parentId === undefined ? null : pageById(current.parentId);
    }
    chain.forEach(function (pid) { delete state.collapsed[pid]; });
    state.page = id;
    state.type = page.type;
    return true;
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

  function setOutcome(text, isError) {
    state.outcome = text;
    state.outcomeError = !!isError;
    var slot = byId('save-outcome');
    if (!slot) return;
    slot.textContent = text || '';
    slot.hidden = !text;
    slot.setAttribute('role', isError ? 'alert' : 'status');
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
    if (state.banner) setBanner(state.banner);
    if (state.outcome) setOutcome(state.outcome, state.outcomeError);
    if (activeId) {
      var focus = byId(activeId);
      if (focus && focus.focus) focus.focus();
    }
  }

  function slot(name) {
    var app = byId('app');
    return app ? app.querySelector('[data-review-slot="' + name + '"]') : null;
  }

  function actionButton(id, label, kind, fn) {
    var button = el('button', { class: 'review-button ' + kind, type: 'button', id: id }, label);
    button.addEventListener('click', fn);
    return button;
  }

  function renderHeader() {
    var header = slot('header');
    if (!header) return;
    header.innerHTML = '';
    header.appendChild(el('p', { class: 'eyebrow' }, mode === 'live' ? 'Live preview' : 'Review snapshot'));
    header.appendChild(el('h1', null, plan.title + ' — sitemap review'));
    var actions = el('div', { class: 'review-actions' });
    var badge = el('p', { class: 'draft-state', id: 'draft-state' }, 'Unsaved presentation changes');
    badge.hidden = !state.dirty;
    actions.appendChild(badge);
    if (mode === 'live') {
      actions.appendChild(actionButton('action-save', 'Save', 'primary', saveDraft));
      actions.appendChild(actionButton('action-export', 'Export snapshot', 'secondary', exportSnapshot));
      actions.appendChild(actionButton('action-reset', 'Reset', 'ghost', resetDraft));
      actions.appendChild(actionButton('action-download', 'Download presentation', 'secondary', function () { downloadPresentation(); }));
    } else {
      actions.appendChild(actionButton('action-download-html', 'Download HTML', 'primary', function () { downloadHtmlFile(); }));
      actions.appendChild(actionButton('action-download', 'Download presentation', 'secondary', function () { downloadPresentation(); }));
      actions.appendChild(actionButton('action-reset', 'Reset', 'ghost', resetDraft));
    }
    header.appendChild(actions);
    updateSaveAvailability();
  }

  var TABS = [['sitemap', 'Sitemap'], ['types', 'Page types'], ['journeys', 'Journeys']];

  function activateTab(id, focusTab) {
    state.view = id;
    syncHash();
    renderNavigation();
    renderCanvas();
    renderInspector();
    if (focusTab) {
      var tab = byId('tab-' + id);
      if (tab) tab.focus();
    }
  }

  function renderNavigation() {
    var nav = slot('navigation');
    if (!nav) return;
    nav.innerHTML = '';
    var tabs = el('div', { class: 'review-tabs', role: 'tablist', 'aria-label': 'Review views' });
    TABS.forEach(function (tab, index) {
      var selected = state.view === tab[0];
      var button = el('button', {
        class: 'review-tab', role: 'tab', id: 'tab-' + tab[0],
        'aria-selected': selected ? 'true' : 'false',
        'aria-controls': 'review-main', tabindex: selected ? '0' : '-1',
      }, tab[1]);
      button.addEventListener('click', function () { activateTab(tab[0], false); });
      button.addEventListener('keydown', function (event) {
        var next = null;
        if (event.key === 'ArrowRight') next = TABS[(index + 1) % TABS.length][0];
        else if (event.key === 'ArrowLeft') next = TABS[(index + TABS.length - 1) % TABS.length][0];
        else if (event.key === 'Home') next = TABS[0][0];
        else if (event.key === 'End') next = TABS[TABS.length - 1][0];
        if (next) {
          event.preventDefault();
          activateTab(next, true);
        }
      });
      tabs.appendChild(button);
    });
    nav.appendChild(tabs);
  }

  /* ---------- sitemap hierarchy ---------- */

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

  var wireCounter = 0;

  function renderNodeCard(page) {
    var link = el('a', { class: 'node', href: '#page=' + page.id, 'data-page': page.id }, null);
    if (page.external !== undefined) link.classList.add('is-external');
    if (!page.required) link.classList.add('is-optional');
    if (state.page === page.id) link.setAttribute('aria-current', 'true');
    var highlighted = highlightIds();
    if (highlighted && highlighted[page.id]) {
      link.setAttribute('data-journey', 'true');
      link.classList.add('is-journey');
    }
    link.appendChild(el('span', { class: 'node-label' }, page.label));
    link.appendChild(el('span', { class: 'node-id' }, page.id));
    link.appendChild(el('span', { class: 'badges' }, pageMarkers(page)));
    return link;
  }

  function disclosureToggle(page, hasKids, groupId) {
    if (!hasKids) {
      var spacer = el('span', { class: 'toggle-spacer', 'aria-hidden': 'true' }, null);
      return spacer;
    }
    var collapsed = !!state.collapsed[page.id];
    var toggle = el('button', {
      class: 'review-button ghost disclosure-toggle', type: 'button',
      'aria-expanded': collapsed ? 'false' : 'true', 'aria-controls': groupId,
      'aria-label': (collapsed ? 'Expand ' : 'Collapse ') + page.label,
    }, collapsed ? '▸' : '▾');
    toggle.addEventListener('click', function () {
      if (state.collapsed[page.id]) delete state.collapsed[page.id];
      else state.collapsed[page.id] = true;
      renderCanvas();
    });
    return toggle;
  }

  function renderOutlineList(pages, listEl, depth) {
    pages.forEach(function (page) {
      var kids = childrenOf(page.id);
      var item = el('li', { class: 'outline-node' });
      var row = el('div', { class: 'node-row' });
      var groupId = 'outline-group-' + (wireCounter++);
      row.appendChild(disclosureToggle(page, kids.length > 0, groupId));
      row.appendChild(renderNodeCard(page));
      item.appendChild(row);
      if (kids.length > 0 && !state.collapsed[page.id]) {
        var group = el('ul', { class: 'outline-children', id: groupId });
        renderOutlineList(kids, group, depth + 1);
        item.appendChild(group);
      }
      listEl.appendChild(item);
    });
  }

  function renderOutline(container) {
    wireCounter = 0;
    var forest = el('ul', { class: 'outline-tree', 'aria-label': 'Sitemap hierarchy' });
    renderOutlineList(roots(), forest, 0);
    container.appendChild(forest);
  }

  var wirePairs = [];
  var wireObserver = null;

  function renderHorizontalRow(page, parent) {
    var row = el('div', { class: 'hrow' });
    var cell = el('div', { class: 'hnode' });
    var kids = childrenOf(page.id);
    var groupId = 'hmap-group-' + (wireCounter++);
    cell.appendChild(disclosureToggle(page, kids.length > 0, groupId));
    var card = renderNodeCard(page);
    cell.appendChild(card);
    row.appendChild(cell);
    if (parent) wirePairs.push({ from: parent.card, to: card });
    if (kids.length > 0 && !state.collapsed[page.id]) {
      var kidsBox = el('div', { class: 'hkids', id: groupId });
      kids.forEach(function (kid) {
        var col = el('div', { class: 'hcol' });
        col.appendChild(renderHorizontalRow(kid, { card: card }));
        kidsBox.appendChild(col);
      });
      row.appendChild(kidsBox);
    }
    return row;
  }

  function renderHorizontalMap(container) {
    wireCounter = 0;
    wirePairs = [];
    if (wireObserver) {
      wireObserver.disconnect();
      wireObserver = null;
    }
    var map = el('div', { class: 'hmap' });
    roots().forEach(function (root) {
      map.appendChild(renderHorizontalRow(root, null));
    });
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'hwires');
    svg.setAttribute('aria-hidden', 'true');
    map.insertBefore(svg, map.firstChild);
    container.appendChild(map);
    requestAnimationFrame(drawWires);
    if (typeof window.ResizeObserver !== 'undefined') {
      wireObserver = new window.ResizeObserver(function () { drawWires(); });
      wireObserver.observe(container);
    }
  }

  function drawWires() {
    var map = document.querySelector('#app .hmap');
    if (!map) return;
    var svg = map.querySelector('.hwires');
    if (!svg) return;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var contentRect = map.getBoundingClientRect();
    var width = map.scrollWidth;
    var height = map.scrollHeight;
    if (!width || !height) return;
    svg.setAttribute('width', String(width));
    svg.setAttribute('height', String(height));
    svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
    wirePairs.forEach(function (pair) {
      if (!pair.from.isConnected || !pair.to.isConnected) return;
      var a = pair.from.getBoundingClientRect();
      var b = pair.to.getBoundingClientRect();
      var x1 = a.right - contentRect.left;
      var y1 = a.top + a.height / 2 - contentRect.top;
      var x2 = b.left - contentRect.left;
      var y2 = b.top + b.height / 2 - contentRect.top;
      if (x2 <= x1) return;
      var midX = (x1 + x2) / 2;
      var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', 'M ' + x1 + ' ' + y1 + ' H ' + midX + ' V ' + y2 + ' H ' + x2);
      svg.appendChild(path);
    });
  }

  function collapseAllParents() {
    Object.keys(pageIndex).forEach(function (id) {
      if (childrenOf(id).length > 0) state.collapsed[id] = true;
    });
  }

  function renderSitemapToolbar(container) {
    var toolbar = el('div', { class: 'toolbar' });
    var group = el('div', { class: 'radio-group', role: 'radiogroup', 'aria-label': 'Sitemap layout' });
    [['vertical', 'Vertical outline'], ['horizontal', 'Horizontal map']].forEach(function (option) {
      var label = el('label', { class: 'radio-option' }, null);
      var input = el('input', { type: 'radio', name: 'sitemap-orientation', value: option[0] });
      if (state.orientation === option[0]) input.checked = true;
      input.addEventListener('change', function () {
        if (!input.checked) return;
        state.orientation = option[0];
        syncHash();
        renderCanvas();
        var current = document.querySelector('input[name="sitemap-orientation"][value="' + state.orientation + '"]');
        if (current) current.focus();
      });
      label.appendChild(input);
      label.appendChild(document.createTextNode(option[1]));
      group.appendChild(label);
    });
    toolbar.appendChild(group);
    var expandAll = el('button', { class: 'review-button secondary', type: 'button' }, 'Expand all');
    expandAll.addEventListener('click', function () {
      state.collapsed = {};
      renderCanvas();
    });
    toolbar.appendChild(expandAll);
    var collapseAll = el('button', { class: 'review-button secondary', type: 'button' }, 'Collapse all');
    collapseAll.addEventListener('click', function () {
      collapseAllParents();
      renderCanvas();
    });
    toolbar.appendChild(collapseAll);
    container.appendChild(toolbar);
  }

  function renderOrgChart(container) {
    renderSitemapToolbar(container);
    var viewport = el('div', {
      class: 'diagram-viewport', tabindex: '0',
      'aria-label': state.orientation === 'horizontal' ? 'Sitemap map, scrollable' : 'Sitemap outline, scrollable',
    });
    if (state.orientation === 'horizontal') renderHorizontalMap(viewport);
    else renderOutline(viewport);
    container.appendChild(viewport);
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
    var detail = el('section', { class: 'detail', 'aria-label': 'Destination details' });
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
    var open = el('button', { class: 'review-button secondary', type: 'button' }, 'Open ' + page.type + ' schematic');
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

  /* Main preview of one type: read-only. All region edits live in the
   * inspector form so the preview never carries duplicate editors. */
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
    template.regions.forEach(function (region) {
      var card = el('div', { class: 'region' });
      card.appendChild(el('span', { class: 'region-kind' }, region.kind));
      card.appendChild(el('span', { class: 'region-label' }, region.label));
      if (region.note) card.appendChild(el('span', { class: 'region-note' }, region.note));
      list.appendChild(card);
    });
    box.appendChild(list);
    box.appendChild(el('p', { class: 'review-help' }, 'Edit regions in the inspector.'));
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
      if (state.type === type) link.setAttribute('aria-current', 'true');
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
      var use = el('button', { class: 'review-button secondary', type: 'button' }, 'Use pattern');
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
    var label = el('label', { class: 'review-field', for: 'flow-select' }, null);
    label.appendChild(el('span', { class: 'field-label' }, 'Journey'));
    var select = el('select', { class: 'review-select', id: 'flow-select' });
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
    label.appendChild(select);
    container.appendChild(label);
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
    var main = document.querySelector('#app main#review-main');
    var canvas = slot('canvas');
    if (!canvas) return;
    if (main) {
      main.setAttribute('role', 'tabpanel');
      main.setAttribute('aria-labelledby', 'tab-' + state.view);
    }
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

  /* ---------- inspector ---------- */

  function renderInspector() {
    var inspector = slot('inspector');
    if (!inspector) return;
    var activeId = document.activeElement && document.activeElement.id;
    inspector.innerHTML = '';
    inspector.appendChild(el('h2', null, 'Inspector'));

    var details = el('details', { class: 'review-disclosure', open: true });
    details.appendChild(el('summary', null, 'Details'));
    if (state.page) {
      var page = pageById(state.page);
      if (page) renderDetails(details, page);
      else details.appendChild(el('p', null, 'Select a destination or page type.'));
    } else if (state.type) {
      var typed = plan.pages.filter(function (p) { return p.type === state.type && p.external === undefined; });
      details.appendChild(el('p', null, state.type + ' — ' + typed.length + ' destination' + (typed.length === 1 ? '' : 's') + ' in plan.'));
    } else {
      details.appendChild(el('p', null, 'Select a destination or page type.'));
    }
    inspector.appendChild(details);

    if (state.type) renderRegionForm(inspector, state.type);
    renderAppearanceDisclosure(inspector);
    renderFilesDisclosure(inspector);

    if (activeId) {
      var focus = byId(activeId);
      if (focus && focus.focus && inspector.contains(focus)) focus.focus();
    }
  }

  var REGION_KINDS = ['navigation', 'content', 'media', 'list', 'form', 'action', 'footer'];

  function refreshRegionPanels() {
    var activeId = document.activeElement && document.activeElement.id;
    renderInspector();
    renderCanvas();
    if (activeId) {
      var focus = byId(activeId);
      if (focus && focus.focus) focus.focus();
    }
  }

  function renderRegionForm(inspector, type) {
    var resolved = ensureProposed(type);
    var template = resolved.template;
    var section = el('section', { class: 'region-form', 'aria-label': 'Regions for ' + type });
    section.appendChild(el('h3', null, 'Regions · ' + type));
    if (resolved.proposed) section.appendChild(el('p', { class: 'review-help' }, 'Proposed schematic — save to keep it.'));
    var list = el('ol', { class: 'region-list' });
    template.regions.forEach(function (region, index) {
      var item = el('li', { class: 'region-item' });
      var meta = el('div', { class: 'region-item-meta' });
      meta.appendChild(el('span', { class: 'region-label' }, region.label));
      meta.appendChild(el('span', { class: 'region-kind' }, region.kind));
      if (region.note) meta.appendChild(el('span', { class: 'region-note' }, region.note));
      item.appendChild(meta);
      var actions = el('div', { class: 'region-actions' });
      function itemButton(label, disabled, fn) {
        var button = el('button', { class: 'review-button ghost', type: 'button', id: 'region-' + region.id + '-' + label.toLowerCase().replace(/[^a-z]+/g, '') }, label);
        if (disabled) button.disabled = true;
        button.addEventListener('click', fn);
        actions.appendChild(button);
      }
      itemButton('Edit', false, function () {
        state.region = region.id;
        setFieldError('region-label', null);
        setFieldError('region-note', null);
        refreshRegionPanels();
      });
      itemButton('Up', index === 0, function () {
        if (index === 0) return;
        ownDraft();
        var regions = templateForType(type).regions;
        var moved = regions.splice(index, 1)[0];
        regions.splice(index - 1, 0, moved);
        markDirty();
        refreshRegionPanels();
      });
      itemButton('Down', index >= template.regions.length - 1, function () {
        ownDraft();
        var regions = templateForType(type).regions;
        if (index >= regions.length - 1) return;
        var moved = regions.splice(index, 1)[0];
        regions.splice(index + 1, 0, moved);
        markDirty();
        refreshRegionPanels();
      });
      itemButton('Delete', false, function () {
        ownDraft();
        templateForType(type).regions.splice(index, 1);
        if (state.region === region.id) state.region = null;
        markDirty();
        refreshRegionPanels();
      });
      item.appendChild(actions);
      list.appendChild(item);
    });
    section.appendChild(list);
    var add = el('button', { class: 'review-button secondary', type: 'button', id: 'region-add' }, 'Add region');
    add.addEventListener('click', function () {
      ownDraft();
      var regions = templateForType(type).regions;
      var next = 1;
      regions.forEach(function (r) {
        var match = /^region-(\d+)$/.exec(r.id);
        if (match && Number(match[1]) >= next) next = Number(match[1]) + 1;
      });
      var created = { id: 'region-' + next, kind: 'content', label: 'New region', note: '' };
      regions.push(created);
      state.region = created.id;
      markDirty();
      refreshRegionPanels();
    });
    section.appendChild(add);

    var active = null;
    template.regions.forEach(function (region) {
      if (region.id === state.region) active = region;
    });
    if (active) renderRegionFields(section, type, active);
    inspector.appendChild(section);
  }

  function renderRegionFields(section, type, region) {
    var edit = el('div', { class: 'region-edit' });
    var labelField = el('label', { class: 'review-field', for: 'region-label' }, null);
    labelField.appendChild(el('span', { class: 'field-label' }, 'Label'));
    var labelInput = el('input', { class: 'review-input', type: 'text', id: 'region-label', value: region.label });
    labelInput.setAttribute('maxlength', '200');
    labelInput.addEventListener('input', function () {
      var value = labelInput.value;
      if (!value || value.length > 200) {
        setFieldError('region-label', 'Label needs 1–200 characters.');
        return;
      }
      setFieldError('region-label', null);
      ownDraft();
      templateForType(type).regions.forEach(function (r) {
        if (r.id === region.id) r.label = value;
      });
      markDirty();
      renderCanvas();
    });
    labelField.appendChild(labelInput);
    labelField.appendChild(el('p', { class: 'review-error', id: 'region-label-error', hidden: true }, state.fieldErrors['region-label'] || ''));
    edit.appendChild(labelField);

    var kindField = el('label', { class: 'review-field', for: 'region-kind' }, null);
    kindField.appendChild(el('span', { class: 'field-label' }, 'Kind'));
    var kindSelect = el('select', { class: 'review-select', id: 'region-kind' });
    REGION_KINDS.forEach(function (kind) {
      var option = el('option', { value: kind }, kind);
      if (region.kind === kind) option.selected = true;
      kindSelect.appendChild(option);
    });
    kindSelect.addEventListener('change', function () {
      ownDraft();
      templateForType(type).regions.forEach(function (r) {
        if (r.id === region.id) r.kind = kindSelect.value;
      });
      markDirty();
      renderCanvas();
    });
    kindField.appendChild(kindSelect);
    edit.appendChild(kindField);

    var noteField = el('label', { class: 'review-field', for: 'region-note' }, null);
    noteField.appendChild(el('span', { class: 'field-label' }, 'Note'));
    var noteInput = el('textarea', { class: 'review-textarea', id: 'region-note', rows: '2' });
    noteInput.value = region.note || '';
    noteInput.setAttribute('maxlength', '1000');
    noteInput.addEventListener('input', function () {
      var value = noteInput.value;
      if (value.length > 1000) {
        setFieldError('region-note', 'Note needs at most 1000 characters.');
        return;
      }
      setFieldError('region-note', null);
      ownDraft();
      templateForType(type).regions.forEach(function (r) {
        if (r.id === region.id) r.note = value;
      });
      markDirty();
      renderCanvas();
    });
    noteField.appendChild(noteInput);
    noteField.appendChild(el('p', { class: 'review-error', id: 'region-note-error', hidden: true }, state.fieldErrors['region-note'] || ''));
    edit.appendChild(noteField);
    section.appendChild(edit);
  }

  /* ---------- appearance controls ---------- */

  var FRIENDLY_NAMES = {
    'primitive.color.canvas': 'Canvas',
    'primitive.color.surface': 'Surface',
    'primitive.color.ink': 'Ink',
    'primitive.color.muted': 'Muted text',
    'primitive.color.border': 'Borders',
    'primitive.color.accent': 'Accent',
    'primitive.color.error': 'Error',
    'primitive.dimension.body-size': 'Body size',
    'primitive.dimension.spacing-unit': 'Spacing unit',
    'primitive.dimension.radius': 'Corner radius',
    'primitive.dimension.node-width': 'Node width',
    'primitive.dimension.sibling-gap': 'Sibling gap',
    'primitive.dimension.level-gap': 'Level gap',
    'primitive.font.family': 'Body font',
  };

  function friendlyName(path) {
    if (FRIENDLY_NAMES[path]) return FRIENDLY_NAMES[path];
    var leaf = path.split('.').pop() || path;
    return leaf.charAt(0).toUpperCase() + leaf.slice(1).replace(/-/g, ' ');
  }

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
    styleEl.textContent = 'body[data-review-style="' + selectedStyle + '"] { ' + rules.join(' ') + ' }';
    document.head.appendChild(styleEl);
  }

  function currentDraftValue(path) {
    var draftDoc = state.draft && state.draft.tokenValues[selectedStyle];
    if (draftDoc && draftDoc[path]) return draftDoc[path].$value;
    var saved = savedPrimitiveDoc(selectedStyle);
    return saved[path] && saved[path].$value;
  }

  function renderColorField(panel, spec) {
    var name = friendlyName(spec.path);
    var group = el('fieldset', { class: 'review-field' });
    group.appendChild(el('legend', { class: 'field-label' }, name));
    group.setAttribute('title', spec.path);
    var axes = [['L', 'Lightness', 0, 1], ['C', 'Chroma', 0, 0.4], ['H', 'Hue', 0, 360]];
    axes.forEach(function (axis, index) {
      var wrap = el('label', { class: 'color-axis', for: 'appearance-' + index + '-' + spec.path }, null);
      wrap.appendChild(el('span', null, axis[1]));
      var input = el('input', {
        class: 'review-input', type: 'number', id: 'appearance-' + index + '-' + spec.path,
        min: String(axis[2]), max: String(axis[3]), step: '0.01',
      });
      var current = colorToInputs(currentDraftValue(spec.path));
      input.value = current[index];
      input.addEventListener('input', function () {
        var next = Number(input.value);
        if (!isFinite(next) || next < axis[2] || next > axis[3]) {
          setFieldError(spec.path, name + ' ' + axis[1].toLowerCase() + ' needs ' + axis[2] + '–' + axis[3] + '.');
          return;
        }
        setFieldError(spec.path, null);
        ownDraft();
        var values = colorToInputs(currentDraftValue(spec.path));
        values[index] = next;
        var doc = draftTokenDoc(selectedStyle);
        doc[spec.path] = { $value: { colorSpace: 'oklch', components: values }, $type: 'color' };
        markDirty();
        applyOverrides();
      });
      wrap.appendChild(input);
      group.appendChild(wrap);
    });
    group.appendChild(el('p', { class: 'review-error', id: spec.path + '-error', hidden: true }, state.fieldErrors[spec.path] || ''));
    panel.appendChild(group);
  }

  function renderDimensionField(panel, spec) {
    var name = friendlyName(spec.path);
    var field = el('label', { class: 'review-field', for: 'appearance-' + spec.path }, null);
    field.setAttribute('title', spec.path);
    field.appendChild(el('span', { class: 'field-label' }, name));
    var input = el('input', {
      class: 'review-input', type: 'number', id: 'appearance-' + spec.path,
      min: String(spec.min || 0), max: String(spec.max || 100), step: '1',
    });
    var saved = savedPrimitiveDoc(selectedStyle);
    var current = currentDraftValue(spec.path);
    input.value = (current && typeof current.value === 'number') ? current.value : (saved[spec.path] && saved[spec.path].$value && saved[spec.path].$value.value) || spec.min || 0;
    input.addEventListener('input', function () {
      var next = Number(input.value);
      if (!isFinite(next) || next < (spec.min || 0) || next > (spec.max == null ? next : spec.max)) {
        setFieldError(spec.path, name + ' needs ' + (spec.min || 0) + '–' + (spec.max == null ? '∞' : spec.max) + ' px.');
        return;
      }
      setFieldError(spec.path, null);
      ownDraft();
      var doc = draftTokenDoc(selectedStyle);
      doc[spec.path] = { $value: { value: next, unit: 'px' }, $type: 'dimension' };
      markDirty();
      applyOverrides();
    });
    field.appendChild(input);
    field.appendChild(el('span', { class: 'review-help' }, (spec.min || 0) + '–' + (spec.max == null ? '∞' : spec.max) + ' px'));
    field.appendChild(el('p', { class: 'review-error', id: spec.path + '-error', hidden: true }, state.fieldErrors[spec.path] || ''));
    panel.appendChild(field);
  }

  function renderFamilyField(panel, spec) {
    var name = friendlyName(spec.path);
    var field = el('label', { class: 'review-field', for: 'appearance-' + spec.path }, null);
    field.setAttribute('title', spec.path);
    field.appendChild(el('span', { class: 'field-label' }, name));
    var control = el('select', { class: 'review-select', id: 'appearance-' + spec.path });
    (spec.choices || []).forEach(function (choice) {
      var option = el('option', { value: choice.join(',') }, choice.join(' + '));
      var current = currentDraftValue(spec.path);
      if (Array.isArray(current) && current.length === choice.length && current.every(function (entry, i) { return entry === choice[i]; })) {
        option.selected = true;
      }
      control.appendChild(option);
    });
    control.addEventListener('change', function () {
      ownDraft();
      var doc = draftTokenDoc(selectedStyle);
      doc[spec.path] = { $value: control.value.split(','), $type: 'fontFamily' };
      markDirty();
      applyOverrides();
    });
    field.appendChild(control);
    panel.appendChild(field);
  }

  function renderAppearanceDisclosure(inspector) {
    var disclosure = el('details', { class: 'review-disclosure' });
    disclosure.appendChild(el('summary', null, 'Appearance'));
    var panel = el('div', { class: 'appearance-panel' });
    (tokenMeta.editable || []).forEach(function (spec) {
      if (spec.kind === 'color') renderColorField(panel, spec);
      else if (spec.kind === 'dimension') renderDimensionField(panel, spec);
      else renderFamilyField(panel, spec);
    });
    var styleField = el('label', { class: 'review-field', for: 'style-select' }, null);
    styleField.appendChild(el('span', { class: 'field-label' }, 'Preview style'));
    var select = el('select', { class: 'review-select', id: 'style-select' });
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
    styleField.appendChild(select);
    panel.appendChild(styleField);
    disclosure.appendChild(panel);
    inspector.appendChild(disclosure);
  }

  function renderFilesDisclosure(inspector) {
    var disclosure = el('details', { class: 'review-disclosure' });
    disclosure.appendChild(el('summary', null, 'Files'));
    var importField = el('label', { class: 'review-field', for: 'import-presentation' }, null);
    importField.appendChild(el('span', { class: 'field-label' }, 'Import presentation'));
    var importInput = el('input', {
      class: 'review-file-input', type: 'file', id: 'import-presentation', accept: 'application/json',
    });
    importInput.addEventListener('change', importPresentation);
    importField.appendChild(importInput);
    importField.appendChild(el('span', { class: 'review-help' }, 'JSON presentation file. A canceled selection changes nothing.'));
    importField.appendChild(el('p', { class: 'review-error', id: 'import-presentation-error', hidden: true }, state.fieldErrors['import-presentation'] || ''));
    disclosure.appendChild(importField);
    inspector.appendChild(disclosure);
  }

  function renderStatus() {
    var status = slot('status');
    if (!status) return;
    status.innerHTML = '';
    var bar = el('p', { class: 'review-footer-line' });
    bar.appendChild(document.createTextNode('Plan ' + planRevision + ' · review ' + reviewRevision + ' · style ' + selectedStyle));
    status.appendChild(bar);
    var outcome = el('p', { class: 'review-outcome', id: 'save-outcome', hidden: true }, state.outcome || '');
    if (state.outcome) outcome.hidden = false;
    status.appendChild(outcome);
    var sources = el('details', { class: 'review-disclosure' });
    sources.appendChild(el('summary', null, 'Sources and revisions'));
    var list = el('dl', { class: 'sources' });
    list.appendChild(el('dt', null, 'Source plan'));
    list.appendChild(el('dd', null, sourceRef + ' · revision ' + planRevision));
    list.appendChild(el('dt', null, 'Review'));
    list.appendChild(el('dd', null, 'revision ' + reviewRevision));
    list.appendChild(el('dt', null, 'Approval'));
    list.appendChild(el('dd', null, 'Approval is recorded in the source plan; this view is not approval evidence.'));
    sources.appendChild(list);
    status.appendChild(sources);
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

  function resetDraft() {
    selectedStyle = PRESENTATION.selectedStyle || 'neutral-light';
    state.draft = null;
    state.dirty = false;
    state.region = null;
    state.fieldErrors = {};
    applyOverrides();
    setOutcome(null, false);
    mountShell();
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
    if (hasFieldErrors()) {
      setOutcome('Fix the highlighted fields before saving.', true);
      return;
    }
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
          setOutcome('Presentation changed elsewhere — reload to see the latest review, or keep editing.', true);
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
      state.fieldErrors = {};
      applyOverrides();
      setOutcome('Saved — review revision ' + (data.reviewRevision || 'updated') + ', presentation clean.', false);
      mountShell();
    }).catch(function (error) {
      setOutcome('Save failed: ' + (error && error.message ? error.message : String(error)), true);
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
      setOutcome('Snapshot exported at revision ' + (data && data.reviewRevision ? data.reviewRevision : 'unknown') + '.', false);
    }).catch(function (error) {
      setOutcome('Export failed: ' + (error && error.message ? error.message : String(error)), true);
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
        styleEl.textContent = 'body[data-review-style="' + selectedStyle + '"] { ' + rules.join(' ') + ' }';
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
        state.fieldErrors = {};
        if (payload.baseRevision !== reviewRevision && mode === 'live') {
          setOutcome('Imported an older presentation draft — saving will conflict until reloaded.', true);
          state.conflict = true;
        } else {
          setOutcome('Imported presentation draft — review it, then save.', false);
        }
        markDirty();
        applyOverrides();
        mountShell();
      } catch (error) {
        setFieldError('import-presentation', 'Import failed: ' + (error && error.message ? error.message : String(error)));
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
    if (state.orientation && state.orientation !== 'vertical') params.set('orientation', state.orientation);
    var next = params.toString();
    window.location.hash = next ? '#' + next : '';
  }

  /* Orientation and selection state are siblings: a malformed orientation
   * value falls back to vertical and never blanks other selections. */
  function applyHash() {
    var params = new window.URLSearchParams(window.location.hash.slice(1));
    var view = params.get('view');
    state.view = view === 'types' || view === 'journeys' ? view : 'sitemap';
    var orientation = params.get('orientation');
    state.orientation = orientation === 'horizontal' ? 'horizontal' : 'vertical';
    var page = params.get('page');
    var flow = params.get('flow');
    state.page = null;
    state.flow = null;
    if (page) {
      if (!selectPage(page)) {
        state.page = pageById(plan.entry) ? plan.entry : null;
        if (state.page) selectPage(state.page);
      }
    }
    if (flow) {
      var found = selectedFlowById(flow);
      state.flow = found ? flow : null;
    }
    var type = params.get('type');
    state.type = type || (state.page ? (pageById(state.page) || {}).type || null : null);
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
      selectPage(href.slice(6));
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
