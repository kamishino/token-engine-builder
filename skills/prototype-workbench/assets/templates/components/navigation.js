import { createIcon } from './icons.js';

export function mountNavigation({ document: doc } = {}) {
  if (!doc) throw new Error('mountNavigation requires a document');
  const sidebar = doc.querySelector('#sidebar');
  const menuButton = doc.querySelector('#menu-button');
  const designNav = doc.querySelector('#design-nav');
  const previewNav = doc.querySelector('#preview-nav');
  const designPanel = doc.querySelector('#design-system');
  const previewPanel = doc.querySelector('#preview-panel');
  const modeDesign = doc.querySelector('#mode-design');
  const modePreview = doc.querySelector('#mode-preview');
  if (!sidebar || !menuButton || !designNav || !previewNav || !designPanel || !previewPanel || !modeDesign || !modePreview) {
    throw new Error('mountNavigation: missing required navigation roots');
  }
  const sections = [...doc.querySelectorAll('[data-catalog-section]')].map((section) => section.id);
  const documentSections = sections.filter((id) => id !== 'typography-helpers');
  let lastDesignSection = 'typography';
  let previewMode = false;
  let desktopDesignExpanded = true;
  const cleanups = [];
  const listen = (target, type, handler, options) => {
    target?.addEventListener(type, handler, options);
    cleanups.push(() => target?.removeEventListener(type, handler, options));
  };

  function applySidebar(open) {
    if (typeof sidebar.open === 'function' && typeof sidebar.close === 'function') {
      if (open) sidebar.open();
      else sidebar.close();
    }
    syncMenuState();
  }
  function syncMenuState() {
    const open = sidebar.getAttribute('aria-hidden') !== 'true';
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Collapse sidebar' : 'Expand sidebar');
    menuButton.querySelector('[data-sidebar-label]').textContent = open ? 'Collapse sidebar' : 'Expand sidebar';
    doc.body.dataset.sidebarExpanded = String(open);
    const iconHost = menuButton.querySelector('[data-sidebar-icon]');
    if (iconHost && iconHost.dataset.open !== String(open)) {
      iconHost.replaceChildren(createIcon(open ? 'panel-left-close' : 'panel-left-open'));
      iconHost.dataset.open = String(open);
    }
  }
  function setActive(id) {
    for (const link of doc.querySelectorAll('[data-section-link]')) {
      const active = link.dataset.sectionLink === id;
      if (active) {
        link.setAttribute('aria-current', 'location');
        link.dataset.active = 'true';
      } else {
        link.removeAttribute('aria-current');
        delete link.dataset.active;
      }
    }
    if (documentSections.includes(id)) {
      lastDesignSection = id;
      modeDesign.href = '#' + id;
      modeDesign.textContent = 'Design System';
    }
  }
  function expandBranch(id) {
    const link = doc.querySelector('[data-section-link="' + id + '"]');
    const details = link?.closest('details');
    if (details) details.open = true;
  }
  function showMode(preview, focusId) {
    if (preview !== previewMode) applySidebar(preview ? false : doc.defaultView.innerWidth >= 768 && desktopDesignExpanded);
    previewMode = preview;
    designNav.hidden = preview;
    previewNav.hidden = !preview;
    designPanel.hidden = preview;
    previewPanel.hidden = !preview;
    modeDesign.removeAttribute('aria-current');
    modePreview.removeAttribute('aria-current');
    (preview ? modePreview : modeDesign).setAttribute('aria-current', 'page');
    if (!preview) setActive(focusId || lastDesignSection);
    else setActive('preview');
  }
  function route() {
    const hash = doc.location.hash.replace('#', '');
    if (hash === 'preview') { showMode(true); return; }
    if (sections.includes(hash)) { showMode(false, hash); expandBranch(hash); return; }
    showMode(false, 'typography');
  }
  function syncActiveFromScroll() {
    if (previewMode) return;
    const threshold = doc.querySelector('.workbench-header').getBoundingClientRect().height + 32;
    const atBottom = doc.defaultView.scrollY + doc.defaultView.innerHeight >= doc.documentElement.scrollHeight - 4;
    const limit = atBottom ? Math.max(threshold, doc.defaultView.innerHeight / 2) : threshold;
    let current = sections[0];
    for (const id of sections) {
      const rect = doc.querySelector('#' + id).getBoundingClientRect();
      if (rect.top <= limit) current = id;
    }
    setActive(current);
  }

  listen(doc.defaultView, 'hashchange', route);
  route();
  listen(doc.defaultView, 'scroll', syncActiveFromScroll, { passive: true });
  listen(doc.defaultView, 'resize', syncActiveFromScroll);
  listen(menuButton, 'click', () => {
    const open = sidebar.getAttribute('aria-hidden') !== 'true';
    if (!previewMode && doc.defaultView.innerWidth >= 768) desktopDesignExpanded = !open;
    applySidebar(!open);
    syncMenuState();
  });
  listen(doc, 'keydown', (event) => {
    if (event.key === 'Escape' && !doc.fullscreenElement && sidebar.getAttribute('aria-hidden') !== 'true') {
      if (typeof sidebar.close === 'function') sidebar.close();
      syncMenuState();
      menuButton.focus();
    }
  });
  listen(sidebar, 'click', (event) => {
    const link = event.target.closest('[data-section-link]');
    if (!link) return;
    const id = link.dataset.sectionLink;
    if (doc.defaultView.innerWidth < 768 && typeof sidebar.close === 'function') sidebar.close();
    syncMenuState();
    const heading = doc.querySelector('#' + id + '-heading') || doc.querySelector('#' + id);
    if (heading instanceof doc.defaultView.HTMLElement && (id === 'preview' || sections.includes(id))) {
      doc.defaultView.setTimeout(() => heading.focus({ preventScroll: true }), 0);
    }
  });
  const breakpoint = doc.defaultView.matchMedia('(min-width: 768px)');
  listen(breakpoint, 'change', () => {
    applySidebar(breakpoint.matches && !previewMode && desktopDesignExpanded);
    syncMenuState();
  });
  const observer = new MutationObserver(syncMenuState);
  observer.observe(sidebar, { attributes: true, attributeFilter: ['aria-hidden'] });
  cleanups.push(() => observer.disconnect());
  listen(doc.defaultView, 'resize', syncMenuState);
  syncMenuState();

  let ready = false;
  const onBasecoat = () => {
    ready = true;
    applySidebar(doc.defaultView.innerWidth >= 768 && !previewMode && desktopDesignExpanded);
  };
  listen(doc, 'basecoat:initialized', onBasecoat);
  // Late module loading: inspect actual readiness instead of only a past event.
  if (sidebar.dataset.sidebarInitialized || doc.readyState === 'complete') {
    ready = true;
    applySidebar(doc.defaultView.innerWidth >= 768 && !previewMode && desktopDesignExpanded);
  }
  let loadTimer = null;
  listen(doc.defaultView, 'load', () => {
    applySidebar(doc.defaultView.innerWidth >= 768 && !previewMode && desktopDesignExpanded);
    loadTimer = doc.defaultView.setTimeout(() => {
      if (!ready && !sidebar.dataset.sidebarInitialized) {
        doc.querySelector('#cdn-warning')?.classList.add('visible');
      }
    }, 3000);
  });
  cleanups.push(() => { if (loadTimer) doc.defaultView.clearTimeout(loadTimer); });

  return {
    destroy() {
      for (const cleanup of cleanups.splice(0)) cleanup();
    },
  };
}
