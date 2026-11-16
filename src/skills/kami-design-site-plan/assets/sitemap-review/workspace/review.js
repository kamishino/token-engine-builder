/* Sitemap review workspace: semantic shell, vertical outline / horizontal map,
 * page-type schematics, appearance controls with explicit save, offline
 * downloads and import. Static document owns the markup; this script binds
 * plan data and behavior. No user data is written with innerHTML; dynamic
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
    saving: false,
    liveSequence: 0,
    deferredEvent: null,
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
    if (save) save.disabled = state.saving || !state.dirty || hasFieldErrors();
    var exportButton = document.getElementById('action-export');
    if (exportButton) exportButton.disabled = state.saving || state.dirty || hasFieldErrors();
    var reset = document.getElementById('action-reset');
    if (reset) reset.disabled = state.saving || !state.dirty;
    var resetSnapshot = document.getElementById('action-reset-snapshot');
    if (resetSnapshot) resetSnapshot.disabled = state.saving || !state.dirty;
    var badge = document.getElementById('draft-state');
    if (badge) badge.hidden = !state.dirty;
    var badgeSnapshot = document.getElementById('draft-state-snapshot');
    if (badgeSnapshot) badgeSnapshot.hidden = !state.dirty;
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

  function instantiate(templateId) {
    var template = document.getElementById(templateId);
    if (!template || !template.content || !template.content.firstElementChild) {
      throw new Error('review document is missing template: ' + templateId);
    }
    return template.content.firstElementChild.cloneNode(true);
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

  var framedStyle = null;
  var boundStatic = false;

  /* Move the authored parts into the selected style framing. Slots are
   * consumed, not duplicated; bound nodes and their state survive. */
  function applyFraming() {
    if (framedStyle === selectedStyle) return;
    var app = byId('app');
    if (!app) return;
    var host = document.createElement('div');
    host.innerHTML = shellTemplate();
    var framing = host.firstElementChild;
    if (!framing) return;
    var slots = framing.querySelectorAll('[data-review-slot]');
    var missing = [];
    Array.prototype.forEach.call(slots, function (slotEl) {
      var name = slotEl.getAttribute('data-review-slot');
      var partNode = app.querySelector('[data-review-part="' + name + '"]');
      if (!partNode) {
        missing.push(name);
        return;
      }
      slotEl.replaceWith(partNode);
    });
    if (missing.length > 0) {
      setBanner('Review shell is missing a part: ' + missing.join(', '));
      return;
    }
    // Item templates and the no-JS note must survive the transplant: they are
    // inert document resources, not part of the shell framing.
    Array.prototype.forEach.call(
      app.querySelectorAll('template[id^="review-"]'),
      function (template) {
        document.body.appendChild(template);
      },
    );
    app.innerHTML = '';
    app.appendChild(framing);
    framedStyle = selectedStyle;
  }

  function slot(name) {
    var app = byId('app');
    return app ? app.querySelector('[data-review-part="' + name + '"]') : null;
  }

  function runBasecoatInit() {
    try {
      if (window.basecoat && typeof window.basecoat.initAll === 'function') {
        window.basecoat.initAll();
      }
    } catch {
      /* Static markup stays usable; dynamic binding continues below. */
    }
  }

  function mountShell() {
    var activeId = document.activeElement && document.activeElement.id;
    applyFraming();
    document.body.setAttribute('data-review-style', selectedStyle);
    bindStatic();
    renderHeader();
    renderCanvas();
    renderInspector();
    renderStatus();
    runBasecoatInit();
    if (state.banner) setBanner(state.banner);
    if (state.outcome) setOutcome(state.outcome, state.outcomeError);
    if (state.saving) setSaving(true);
    if (activeId) {
      var focus = byId(activeId);
      if (focus && focus.focus) focus.focus();
    }
  }

  /* ---------- static binding (once; nodes survive style switches) ---------- */

  function bindStatic() {
    if (boundStatic) return;
    boundStatic = true;
    bindHeader();
    bindNavigation();
    bindToolbar();
    bindRegionAdd();
    bindFiles();
  }

  function bindRegionAdd() {
    var add = byId('region-add');
    if (!add || add.dataset.bound === 'true') return;
    add.dataset.bound = 'true';
    add.onclick = function () {
      if (state.saving) return;
      if (!state.type) return;
      ownDraft();
      var regions = templateForType(state.type).regions;
      var next = 1;
      regions.forEach(function (r) {
        var match = /^region-(\d+)$/.exec(r.id);
        if (match && Number(match[1]) >= next) next = Number(match[1]) + 1;
      });
      var created = { id: 'region-' + next, kind: 'content', label: 'New region', note: '' };
      regions.push(created);
      state.region = created.id;
      markDirty();
      renderInspector();
      renderCanvas();
    };
  }

  function bindHeader() {
    var save = byId('action-save');
    if (save) save.onclick = function () { saveDraft(); };
    var exportButton = byId('action-export');
    if (exportButton) exportButton.onclick = function () { exportSnapshot(); };
    var reset = byId('action-reset');
    if (reset) reset.onclick = function () { resetDraft(); };
    var download = byId('action-download');
    if (download) download.onclick = function () { downloadPresentation(); };
    var downloadHtml = byId('action-download-html');
    if (downloadHtml) downloadHtml.onclick = function () { downloadHtmlFile(); };
    var downloadSnapshot = byId('action-download-snapshot');
    if (downloadSnapshot) downloadSnapshot.onclick = function () { downloadPresentation(); };
    var resetSnapshot = byId('action-reset-snapshot');
    if (resetSnapshot) resetSnapshot.onclick = function () { resetDraft(); };
    updateSaveAvailability();
  }

  var TABS = [['sitemap', 'Sitemap'], ['types', 'Page types'], ['journeys', 'Journeys']];
  var TAB_IDS = { sitemap: 'tab-sitemap', types: 'tab-types', journeys: 'tab-journeys' };
  var tabObserver = null;

  function setTabSelected(tabId) {
    var tab = byId(tabId);
    if (!tab) return false;
    if (typeof tab.select === 'function') {
      try {
        tab.select();
        return true;
      } catch {
        /* fall through to manual sync */
      }
    }
    TABS.forEach(function (entry) {
      var other = byId('tab-' + entry[0]);
      if (!other) return;
      var selected = 'tab-' + entry[0] === tabId;
      other.setAttribute('aria-selected', selected ? 'true' : 'false');
      other.tabIndex = selected ? 0 : -1;
      var panel = document.getElementById(other.getAttribute('aria-controls') || '');
      if (panel) panel.hidden = !selected;
    });
    return true;
  }

  function viewForTab(tabId) {
    for (var i = 0; i < TABS.length; i++) {
      if ('tab-' + TABS[i][0] === tabId) return TABS[i][0];
    }
    return null;
  }

  function activateTab(id, focusTab) {
    state.view = id;
    syncHash();
    renderCanvas();
    renderInspector();
    if (focusTab) {
      var tab = byId('tab-' + id);
      if (tab) tab.focus();
    }
  }

  function bindNavigation() {
    if (tabObserver) tabObserver.disconnect();
    tabObserver = new MutationObserver(function (records) {
      records.forEach(function (record) {
        if (record.type !== 'attributes' || record.attributeName !== 'aria-selected') return;
        var tab = record.target;
        if (!(tab instanceof HTMLElement)) return;
        if (tab.getAttribute('aria-selected') !== 'true') return;
        var next = viewForTab(tab.id);
        if (next && next !== state.view) activateTab(next, false);
      });
    });
    TABS.forEach(function (tab) {
      var node = byId('tab-' + tab[0]);
      if (node) tabObserver.observe(node, { attributes: true, attributeFilter: ['aria-selected'] });
    });
  }

  function bindToolbar() {
    var radios = document.querySelectorAll('input[name="sitemap-orientation"]');
    Array.prototype.forEach.call(radios, function (input) {
      input.onchange = function () {
        if (!input.checked) return;
        state.orientation = input.value === 'horizontal' ? 'horizontal' : 'vertical';
        syncHash();
        renderCanvas();
        var current = document.querySelector('input[name="sitemap-orientation"][value="' + state.orientation + '"]');
        if (current && current.focus) current.focus();
      };
    });
    var expandAll = document.querySelector('[data-review-action="expand-all"]');
    if (expandAll) {
      expandAll.onclick = function () {
        state.collapsed = {};
        renderCanvas();
      };
    }
    var collapseAll = document.querySelector('[data-review-action="collapse-all"]');
    if (collapseAll) {
      collapseAll.onclick = function () {
        collapseAllParents();
        renderCanvas();
      };
    }
  }

  function renderHeader() {
    var header = slot('header');
    if (!header) return;
    var eyebrow = header.querySelector('.eyebrow');
    if (eyebrow) eyebrow.textContent = mode === 'live' ? 'Live preview' : 'Review snapshot';
    var title = header.querySelector('h1');
    if (title) title.textContent = plan.title + ' — sitemap review';
    var live = byId('actions-live');
    var snapshot = byId('actions-snapshot');
    if (live) live.hidden = mode !== 'live';
    if (snapshot) snapshot.hidden = mode !== 'snapshot';
    updateSaveAvailability();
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

  function bindNodeCard(card, page) {
    card.setAttribute('href', '#page=' + page.id);
    card.setAttribute('data-page', page.id);
    if (page.external !== undefined) card.classList.add('is-external');
    if (!page.required) card.classList.add('is-optional');
    if (state.page === page.id) card.setAttribute('aria-current', 'true');
    else card.removeAttribute('aria-current');
    var highlighted = highlightIds();
    if (highlighted && highlighted[page.id]) {
      card.setAttribute('data-journey', 'true');
      card.classList.add('is-journey');
    } else {
      card.removeAttribute('data-journey');
      card.classList.remove('is-journey');
    }
    var label = card.querySelector('.node-label');
    if (label) label.textContent = page.label;
    var id = card.querySelector('.node-id');
    if (id) id.textContent = page.id;
    var markers = card.querySelector('.badges');
    if (markers) markers.textContent = pageMarkers(page);
  }

  function disclosureToggle(page, hasKids, groupId) {
    if (!hasKids) {
      var spacer = document.createElement('span');
      spacer.className = 'toggle-spacer';
      spacer.setAttribute('aria-hidden', 'true');
      return spacer;
    }
    var collapsed = !!state.collapsed[page.id];
    var toggle = document.createElement('button');
    toggle.className = 'review-button ghost disclosure-toggle';
    toggle.type = 'button';
    toggle.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    toggle.setAttribute('aria-controls', groupId);
    toggle.setAttribute('aria-label', (collapsed ? 'Expand ' : 'Collapse ') + page.label);
    toggle.textContent = collapsed ? '▸' : '▾';
    toggle.addEventListener('click', function () {
      if (state.collapsed[page.id]) delete state.collapsed[page.id];
      else state.collapsed[page.id] = true;
      renderCanvas();
    });
    return toggle;
  }

  function renderOutlineList(pages, listEl) {
    pages.forEach(function (page) {
      var kids = childrenOf(page.id);
      var item = instantiate('review-outline-node');
      var groupId = 'outline-group-' + (wireCounter++);
        var toggleHost = item.querySelector('.toggle-spacer');
      if (toggleHost) toggleHost.replaceWith(disclosureToggle(page, kids.length > 0, groupId));
      var card = item.querySelector('[data-ui-part="card"]');
      if (card) bindNodeCard(card, page);
      var group = item.querySelector('.outline-children');
      if (group) group.id = groupId;
      if (kids.length > 0 && !state.collapsed[page.id]) {
        renderOutlineList(kids, group);
      } else if (group) {
        group.remove();
      }
      listEl.appendChild(item);
    });
  }

  function renderOutline(container) {
    wireCounter = 0;
    container.innerHTML = '';
    var forest = document.createElement('ul');
    forest.className = 'outline-tree';
    forest.setAttribute('aria-label', 'Sitemap hierarchy');
    renderOutlineList(roots(), forest);
    container.appendChild(forest);
  }

  var wirePairs = [];
  var wireObserver = null;

  function renderHorizontalRow(page, parentCard) {
    var row = instantiate('review-map-row');
    var kids = childrenOf(page.id);
    var groupId = 'hmap-group-' + (wireCounter++);
    var toggleHost = row.querySelector('.toggle-spacer');
    if (toggleHost) toggleHost.replaceWith(disclosureToggle(page, kids.length > 0, groupId));
    var card = row.querySelector('[data-ui-part="card"]');
    if (card) bindNodeCard(card, page);
    if (parentCard && card) wirePairs.push({ from: parentCard, to: card });
    var kidsBox = row.querySelector('[data-ui-part="children"]');
    if (kidsBox) {
      kidsBox.id = groupId;
      if (kids.length > 0 && !state.collapsed[page.id]) {
        kids.forEach(function (kid) {
          var col = document.createElement('div');
          col.className = 'hcol';
          col.appendChild(renderHorizontalRow(kid, card));
          kidsBox.appendChild(col);
        });
      } else {
        kidsBox.remove();
      }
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
    container.innerHTML = '';
    var map = document.createElement('div');
    map.className = 'hmap';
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
      setTabForView('types');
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
      var card = instantiate('review-region');
      var kind = card.querySelector('[data-ui-part="kind"]');
      if (kind) kind.textContent = region.kind;
      var label = card.querySelector('[data-ui-part="label"]');
      if (label) label.textContent = region.label;
      var note = card.querySelector('[data-ui-part="note"]');
      if (note) {
        if (region.note) note.textContent = region.note;
        else note.remove();
      }
      list.appendChild(card);
    });
    box.appendChild(list);
    box.appendChild(el('p', { class: 'review-help' }, 'Edit regions in the inspector.'));
    container.appendChild(box);
  }

  function renderTypeGallery(container) {
    container.innerHTML = '';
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
        state.view = 'types';
        syncHash();
        setTabForView('types');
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
    container.innerHTML = '';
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
        var item = instantiate('review-journey-step');
        var num = item.querySelector('[data-ui-part="num"]');
        if (num) num.textContent = String(index + 1);
        var link = item.querySelector('[data-ui-part="link"]');
        if (link) {
          link.setAttribute('href', '#page=' + pageId);
          link.textContent = page ? page.label : pageId;
        }
        var id = item.querySelector('[data-ui-part="id"]');
        if (id) id.textContent = pageId;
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
    var counts = canvas.querySelector('[data-review-host="counts"]');
    if (counts) {
      counts.innerHTML = '';
      summaryCounts().forEach(function (text) { counts.appendChild(el('li', null, text)); });
    }
    var sitemapPanel = canvas.querySelector('#review-panel-sitemap');
    var typesPanel = canvas.querySelector('#review-panel-types');
    var journeysPanel = canvas.querySelector('#review-panel-journeys');
    var viewport = canvas.querySelector('[data-review-host="sitemap-viewport"]');
    var galleryHost = canvas.querySelector('[data-review-host="type-gallery"]');
    var schematicHost = canvas.querySelector('[data-review-host="type-schematic"]');
    var journeysHost = canvas.querySelector('[data-review-host="journeys"]');
    var radios = canvas.querySelectorAll('input[name="sitemap-orientation"]');
    Array.prototype.forEach.call(radios, function (input) {
      input.checked = input.value === state.orientation;
    });
    [sitemapPanel, typesPanel, journeysPanel].forEach(function (panel) {
      if (panel) panel.hidden = true;
    });
    if (state.view === 'sitemap') {
      if (sitemapPanel) sitemapPanel.hidden = false;
      if (viewport) {
        if (state.orientation === 'horizontal') renderHorizontalMap(viewport);
        else renderOutline(viewport);
      }
    } else if (state.view === 'types') {
      if (typesPanel) typesPanel.hidden = false;
      if (viewport) viewport.innerHTML = '';
      if (journeysHost) journeysHost.innerHTML = '';
      if (galleryHost) renderTypeGallery(galleryHost);
      if (schematicHost) {
        schematicHost.innerHTML = '';
        if (state.type) renderSchematic(schematicHost, state.type);
      }
    } else {
      if (journeysPanel) journeysPanel.hidden = false;
      if (viewport) viewport.innerHTML = '';
      if (schematicHost) schematicHost.innerHTML = '';
      if (galleryHost) galleryHost.innerHTML = '';
      if (journeysHost) renderJourneys(journeysHost);
    }
  }

  /* ---------- inspector ---------- */

  function renderInspector() {
    var inspector = slot('inspector');
    if (!inspector) return;
    var activeId = document.activeElement && document.activeElement.id;
    var details = inspector.querySelector('[data-review-host="details"]');
    if (details) {
      details.innerHTML = '';
      if (state.page) {
        var page = pageById(state.page);
        if (page) {
          renderDetails(details, page);
        } else {
          details.appendChild(el('p', null, 'Select a destination or page type.'));
        }
      } else if (state.type) {
        var typed = plan.pages.filter(function (p) { return p.type === state.type && p.external === undefined; });
        details.appendChild(el('p', null, state.type + ' — ' + typed.length + ' destination' + (typed.length === 1 ? '' : 's') + ' in plan.'));
      } else {
        details.appendChild(el('p', null, 'Select a destination or page type.'));
      }
    }
    if (state.type) renderRegionForm(inspector, state.type);
    else {
      var form = inspector.querySelector('[data-review-host="region-form"]');
      if (form) form.hidden = true;
    }
    renderAppearancePanel();
    if (activeId) {
      var focus = byId(activeId);
      if (focus && focus.focus && inspector.contains(focus)) focus.focus();
    }
  }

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
    var section = inspector.querySelector('[data-review-host="region-form"]');
    if (!section) return;
    var resolved = ensureProposed(type);
    var template = resolved.template;
    section.hidden = false;
    var title = section.querySelector('[data-review-text="region-title"]');
    if (title) title.textContent = 'Regions · ' + type;
    var help = section.querySelector('[data-review-text="region-help"]');
    if (help) {
      help.hidden = !resolved.proposed;
      if (resolved.proposed) help.textContent = 'Proposed schematic — save to keep it.';
    }
    var list = section.querySelector('[data-review-host="region-list"]');
    if (list) {
      list.innerHTML = '';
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
    }
    var edit = section.querySelector('[data-review-host="region-edit"]');
    var active = null;
    template.regions.forEach(function (region) {
      if (region.id === state.region) active = region;
    });
    if (edit) {
      if (active) {
        edit.hidden = false;
        bindRegionFields(section, type, active);
      } else {
        edit.hidden = true;
      }
    }
  }

  function bindRegionFields(section, type, region) {
    var key = type + ':' + region.id;
    var labelInput = section.querySelector('#region-label');
    if (labelInput) {
      if (labelInput.dataset.boundKey !== key) {
        labelInput.dataset.boundKey = key;
        labelInput.oninput = function () {
          var value = labelInput.value;
          if (!value || value.length > 200) {
            setFieldError('region-label', 'Label needs 1–200 characters.');
            return;
          }
          setFieldError('region-label', null);
          ownDraft();
          var current = currentRegion(state.type, state.region);
          if (current) current.label = value;
          markDirty();
          renderCanvas();
        };
      }
      if (document.activeElement !== labelInput) labelInput.value = region.label;
    }
    var kindSelect = section.querySelector('#region-kind');
    if (kindSelect) {
      if (kindSelect.dataset.boundKey !== key) {
        kindSelect.dataset.boundKey = key;
        kindSelect.onchange = function () {
          ownDraft();
          var current = currentRegion(state.type, state.region);
          if (current) current.kind = kindSelect.value;
          markDirty();
          renderCanvas();
        };
      }
      if (document.activeElement !== kindSelect) kindSelect.value = region.kind;
    }
    var noteInput = section.querySelector('#region-note');
    if (noteInput) {
      if (noteInput.dataset.boundKey !== key) {
        noteInput.dataset.boundKey = key;
        noteInput.oninput = function () {
          var value = noteInput.value;
          if (value.length > 1000) {
            setFieldError('region-note', 'Note needs at most 1000 characters.');
            return;
          }
          setFieldError('region-note', null);
          ownDraft();
          var current = currentRegion(state.type, state.region);
          if (current) current.note = value;
          markDirty();
          renderCanvas();
        };
      }
      if (document.activeElement !== noteInput) noteInput.value = region.note || '';
    }
  }

  function currentRegion(type, id) {
    var template = templateForType(type);
    if (!template) return null;
    for (var i = 0; i < template.regions.length; i++) {
      if (template.regions[i].id === id) return template.regions[i];
    }
    return null;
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
    var group = instantiate('review-color-field');
    group.setAttribute('title', spec.path);
    var legend = group.querySelector('[data-ui-part="name"]');
    if (legend) legend.textContent = name;
    var axes = group.querySelector('[data-ui-part="axes"]');
    var defs = [['Lightness', 0, 1], ['Chroma', 0, 0.4], ['Hue', 0, 360]];
    defs.forEach(function (axis, index) {
      var wrap = el('label', { class: 'color-axis', for: 'appearance-' + index + '-' + spec.path }, null);
      wrap.appendChild(el('span', null, axis[0]));
      var input = el('input', {
        class: 'review-input', type: 'number', id: 'appearance-' + index + '-' + spec.path,
        min: String(axis[1]), max: String(axis[2]), step: '0.01',
      });
      var current = colorToInputs(currentDraftValue(spec.path));
      input.value = current[index];
      input.addEventListener('input', function () {
        var next = Number(input.value);
        if (!isFinite(next) || next < axis[1] || next > axis[2]) {
          setFieldError(spec.path, name + ' ' + axis[0].toLowerCase() + ' needs ' + axis[1] + '–' + axis[2] + '.');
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
      if (axes) axes.appendChild(wrap);
    });
    var err = group.querySelector('[data-ui-part="error"]');
    if (err) {
      err.id = spec.path + '-error';
      err.textContent = state.fieldErrors[spec.path] || '';
      err.hidden = !state.fieldErrors[spec.path];
    }
    panel.appendChild(group);
  }

  function renderDimensionField(panel, spec) {
    var name = friendlyName(spec.path);
    var field = instantiate('review-dimension-field');
    field.setAttribute('title', spec.path);
    var nameNode = field.querySelector('[data-ui-part="name"]');
    if (nameNode) nameNode.textContent = name;
    var input = field.querySelector('[data-ui-part="control"]');
    input.id = 'appearance-' + spec.path;
    var wrap = field.querySelector('[data-ui-part="wrap"]');
    if (wrap) wrap.setAttribute('for', input.id);
    var saved = savedPrimitiveDoc(selectedStyle);
    var current = currentDraftValue(spec.path);
    input.value = (current && typeof current.value === 'number') ? current.value : (saved[spec.path] && saved[spec.path].$value && saved[spec.path].$value.value) || spec.min || 0;
    input.min = String(spec.min || 0);
    input.max = String(spec.max == null ? 100 : spec.max);
    input.step = '1';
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
    var help = field.querySelector('[data-ui-part="help"]');
    if (help) help.textContent = (spec.min || 0) + '–' + (spec.max == null ? '∞' : spec.max) + ' px';
    var err = field.querySelector('[data-ui-part="error"]');
    if (err) {
      err.id = spec.path + '-error';
      err.textContent = state.fieldErrors[spec.path] || '';
      err.hidden = !state.fieldErrors[spec.path];
    }
    panel.appendChild(field);
  }

  function renderFamilyField(panel, spec) {
    var name = friendlyName(spec.path);
    var field = instantiate('review-family-field');
    field.setAttribute('title', spec.path);
    var nameNode = field.querySelector('[data-ui-part="name"]');
    if (nameNode) nameNode.textContent = name;
    var control = field.querySelector('[data-ui-part="control"]');
    control.id = 'appearance-' + spec.path;
    var wrap = field.querySelector('[data-ui-part="wrap"]');
    if (wrap) wrap.setAttribute('for', control.id);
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
    panel.appendChild(field);
  }

  function renderAppearancePanel() {
    var inspector = slot('inspector');
    if (!inspector) return;
    var panel = inspector.querySelector('[data-review-host="appearance-panel"]');
    if (!panel) return;
    panel.innerHTML = '';
    (tokenMeta.editable || []).forEach(function (spec) {
      if (spec.kind === 'color') renderColorField(panel, spec);
      else if (spec.kind === 'dimension') renderDimensionField(panel, spec);
      else renderFamilyField(panel, spec);
    });
    bindStyleSelect();
  }

  function bindStyleSelect() {
    var select = byId('style-select');
    if (!select) return;
    if (select.options.length === 0) {
      (PRESENTATION.reviewStyles || ['neutral-light']).forEach(function (id) {
        var option = el('option', { value: id }, id);
        select.appendChild(option);
      });
    }
    select.value = selectedStyle;
    if (select.dataset.bound === 'true') return;
    select.dataset.bound = 'true';
    select.addEventListener('change', function () {
      if (state.saving) {
        select.value = selectedStyle;
        return;
      }
      selectedStyle = select.value;
      ownDraft().selectedStyle = selectedStyle;
      markDirty();
      applyOverrides();
      mountShell();
    });
  }

  function bindFiles() {
    var importInput = byId('import-presentation');
    if (!importInput || importInput.dataset.bound === 'true') return;
    importInput.dataset.bound = 'true';
    importInput.addEventListener('change', importPresentation);
  }

  function renderStatus() {
    var status = slot('status');
    if (!status) return;
    var bar = status.querySelector('.review-footer-line');
    if (bar) bar.textContent = 'Plan ' + planRevision + ' · review ' + reviewRevision + ' · style ' + selectedStyle;
    var outcome = byId('save-outcome');
    if (outcome) {
      outcome.textContent = state.outcome || '';
      outcome.hidden = !state.outcome;
    }
    var sources = status.querySelector('dl.sources');
    if (sources) {
      var cells = sources.querySelectorAll('dd');
      if (cells[0]) cells[0].textContent = sourceRef + ' · revision ' + planRevision;
      if (cells[1]) cells[1].textContent = 'revision ' + reviewRevision;
    }
  }

  /* ---------- persistence ---------- */

  /* ---------- committed-state adoption ---------- */

  function sameValue(a, b) {
    if (Array.isArray(a) || Array.isArray(b)) {
      if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
      for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
      return true;
    }
    if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return a === b;
    if (a.components || b.components) {
      var ac = a.components || [];
      var bc = b.components || [];
      if (ac.length !== bc.length) return false;
      for (var c = 0; c < ac.length; c++) if (ac[c] !== bc[c]) return false;
      if (a.colorSpace !== b.colorSpace) return false;
      return (a.alpha == null ? 1 : a.alpha) === (b.alpha == null ? 1 : b.alpha);
    }
    if (a.unit || b.unit) return a.value === b.value && a.unit === b.unit;
    return JSON.stringify(a) === JSON.stringify(b);
  }

  function sameRecord(current, next) {
    if (!current || !next) return !current && !next;
    return current.$type === next.$type && sameValue(current.$value, next.$value);
  }

  /** Only leaves whose effective editable value differs from the loaded baseline. */
  function tokenEdits() {
    if (!state.draft) return [];
    var edits = [];
    Object.keys(state.draft.tokenValues).forEach(function (style) {
      var doc = state.draft.tokenValues[style];
      var saved = savedPrimitiveDoc(style);
      Object.keys(doc).forEach(function (path) {
        if (sameRecord(doc[path], saved[path])) return;
        edits.push({ style: style, path: path, $type: doc[path].$type, $value: doc[path].$value });
      });
    });
    return edits;
  }

  function setSaving(saving) {
    state.saving = saving;
    var actions = byId('actions-live');
    var inspector = document.querySelector('[data-review-part="inspector"]');
    [actions, inspector].forEach(function (node) {
      if (!node) return;
      if (saving) {
        node.setAttribute('inert', '');
        node.setAttribute('aria-busy', 'true');
      } else {
        node.removeAttribute('inert');
        node.removeAttribute('aria-busy');
      }
    });
    updateSaveAvailability();
  }

  function updateTokenCss(tokenCss) {
    var styleEl = byId('sitemap-token-css');
    if (!styleEl || !tokenCss) return;
    var css = [];
    Object.keys(tokenCss).forEach(function (style) { css.push(tokenCss[style]); });
    styleEl.textContent = '\n' + css.join('\n') + '\n';
  }

  function applyRemoteState(data) {
    if (!data || typeof data.sequence !== 'number' || data.sequence <= state.liveSequence) return;
    state.liveSequence = data.sequence;
    if (data.error) {
      setBanner('Plan invalid — showing last valid review. ' + data.error);
      return;
    }
    if (data.revision && data.revision !== reviewRevision) {
      if (state.dirty) {
        setBanner('Presentation changed elsewhere — reload to see the latest review, or keep editing.');
        state.conflict = true;
        return;
      }
      window.location.reload();
      return;
    }
    if (!state.conflict) setBanner(null);
  }

  function captureFocus() {
    var active = document.activeElement;
    if (!active || !active.id) return null;
    return {
      id: active.id,
      start: typeof active.selectionStart === 'number' ? active.selectionStart : null,
      end: typeof active.selectionEnd === 'number' ? active.selectionEnd : null,
    };
  }

  /* Chromium re-enables focusability of a formerly inert subtree a frame later;
   * retry briefly instead of stealing focus from later user navigation. */
  function restoreFocus(captured, activeDuringRequest, attempts) {
    if (!captured) return;
    var current = document.activeElement;
    var body = document.body;
    if (
      current !== body &&
      current !== document.documentElement &&
      current !== activeDuringRequest &&
      (!current || current.id !== captured.id)
    ) {
      return;
    }
    var node = byId(captured.id);
    if (!node || typeof node.focus !== 'function') return;
    node.focus();
    if (document.activeElement === node) {
      if (captured.start !== null && typeof node.setSelectionRange === 'function') {
        try { node.setSelectionRange(captured.start, captured.end); } catch { /* unsupported input */ }
      }
      return;
    }
    if (attempts > 0) {
      window.setTimeout(function () {
        restoreFocus(captured, activeDuringRequest, attempts - 1);
      }, 50);
    }
  }

  function adoptCommitted(data) {
    var presentation = data.presentation || {};
    if (presentation.styles) {
      PRESENTATION.styles = presentation.styles;
      shells = presentation.styles;
    }
    if (presentation.tokenCssNames) PRESENTATION.tokenCssNames = presentation.tokenCssNames;
    if (presentation.commonPatterns) {
      PRESENTATION.commonPatterns = presentation.commonPatterns;
      commonPatterns = presentation.commonPatterns;
    }
    if (presentation.pageTypes) PRESENTATION.pageTypes = presentation.pageTypes;
    if (presentation.styleTokens) PRESENTATION.styleTokens = presentation.styleTokens;
    if (presentation.reviewStyles) PRESENTATION.reviewStyles = presentation.reviewStyles;
    if (presentation.tokenMeta) tokenMeta = presentation.tokenMeta;
    if (presentation.tokenCss) {
      PRESENTATION.tokenCss = presentation.tokenCss;
      updateTokenCss(presentation.tokenCss);
    }
    if (typeof presentation.reviewRevision === 'string') reviewRevision = presentation.reviewRevision;
    else if (typeof data.reviewRevision === 'string') reviewRevision = data.reviewRevision;
    if (typeof data.planRevision === 'string') planRevision = data.planRevision;
    if (typeof data.sequence === 'number' && data.sequence > state.liveSequence) {
      state.liveSequence = data.sequence;
    }
    state.draft = null;
    state.dirty = false;
    state.fieldErrors = {};
    state.conflict = false;
    applyOverrides();
    renderStatus();
    updateSaveAvailability();
    setOutcome('Saved — review revision ' + (data.reviewRevision || 'updated') + ', presentation clean.', false);
  }

  function resetDraft() {
    if (state.saving) return;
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

  function releaseSave(failed, message) {
    setSaving(false);
    if (failed) {
      if (message) setOutcome(message, true);
      if (/changed|conflict|reload/i.test(message || '')) state.conflict = true;
    }
    var deferred = state.deferredEvent;
    state.deferredEvent = null;
    if (deferred) applyRemoteState(deferred);
  }

  function saveDraft() {
    if (mode !== 'live' || state.saving) return;
    if (hasFieldErrors()) {
      setOutcome('Fix the highlighted fields before saving.', true);
      return;
    }
    var captured = captureFocus();
    var activeDuringRequest = document.activeElement;
    setSaving(true);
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
        if (response.ok) return response.json();
        return response.text().then(function (text) {
          throw new Error(text.trim() || 'save failed: ' + response.status);
        });
      });
    }).then(function (data) {
      adoptCommitted(data);
      releaseSave(false);
      window.setTimeout(function () { restoreFocus(captured, activeDuringRequest, 10); }, 0);
    }).catch(function (error) {
      releaseSave(true, 'Save failed: ' + (error && error.message ? error.message : String(error)));
      window.setTimeout(function () { restoreFocus(captured, activeDuringRequest, 10); }, 0);
    });
  }

  function exportSnapshot() {
    if (mode !== 'live' || state.saving) return;
    ensureSession().then(function (token) {
      return window.fetch('api/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Review-Token': token },
        body: '{}'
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
    var live = clone.querySelector('#actions-live');
    if (live) live.setAttribute('hidden', '');
    var snapshot = clone.querySelector('#actions-snapshot');
    if (snapshot) snapshot.removeAttribute('hidden');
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
    if (state.saving) return;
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
    setTabForView(state.view);
    renderCanvas();
    renderInspector();
  }

  function setTabForView(view) {
    var tabId = TAB_IDS[view] || TAB_IDS.sitemap;
    setTabSelected(tabId);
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
      setTabForView('types');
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
        if (state.saving) {
          if (!state.deferredEvent || (data && data.sequence >= state.deferredEvent.sequence)) {
            state.deferredEvent = data;
          }
          return;
        }
        applyRemoteState(data);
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
