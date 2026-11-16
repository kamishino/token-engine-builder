/* Sitemap review interactions: hash-driven selection and live refresh.
 * No user data is written with innerHTML; all dynamic text uses textContent.
 * In snapshot mode no network connection is opened. */
(function () {
  'use strict';

  var mode = window.__sitemapMode === 'live' ? 'live' : 'snapshot';
  var banner = document.getElementById('live-banner');
  var flowSelect = document.getElementById('flow-select');

  function show(el) {
    if (el) el.hidden = false;
  }

  function hideAll(selector) {
    Array.prototype.forEach.call(document.querySelectorAll(selector), function (el) {
      el.hidden = true;
    });
  }

  function selectPage(id) {
    hideAll('.detail');
    var el = id ? document.getElementById('page-' + id) : null;
    if (el) {
      show(el);
      return true;
    }
    return false;
  }

  function selectFlow(id) {
    hideAll('.flow');
    var el = id ? document.getElementById('flow-' + id) : null;
    if (flowSelect) flowSelect.value = id || '';
    if (el) {
      show(el);
      return true;
    }
    return false;
  }

  function applyHash() {
    var params = new URLSearchParams(window.location.hash.slice(1));
    var page = params.get('page');
    var flow = params.get('flow');
    var pageOk = page ? selectPage(page) : false;
    var flowOk = flow ? selectFlow(flow) : false;
    if (page && !pageOk) {
      // Unknown page ids fall back to the entry point; entry carries data-entry.
      var entry = document.querySelector('[data-entry]');
      if (entry) selectPage(entry.getAttribute('data-entry'));
    }
    if (flow && !flowOk && flowSelect) flowSelect.value = '';
  }

  function setBanner(text) {
    if (!banner) return;
    if (!text) {
      banner.hidden = true;
      banner.textContent = '';
    } else {
      banner.textContent = text;
      banner.hidden = false;
    }
  }

  document.addEventListener('click', function (event) {
    var anchor = event.target && event.target.closest ? event.target.closest('a[href^="#"]') : null;
    if (!anchor) return;
    // Let the hash update, then apply selection on the next tick.
    window.setTimeout(applyHash, 0);
  });

  if (flowSelect) {
    flowSelect.addEventListener('change', function () {
      var params = new URLSearchParams(window.location.hash.slice(1));
      if (flowSelect.value) params.set('flow', flowSelect.value);
      else params.delete('flow');
      var next = params.toString();
      window.location.hash = next ? '#' + next : '';
      applyHash();
    });
  }

  window.addEventListener('hashchange', applyHash);
  applyHash();

  if (mode !== 'live' || typeof EventSource === 'undefined') return;

  var source;
  try {
    source = new EventSource('events');
  } catch {
    setBanner('Live updates unavailable: event stream failed to open.');
    return;
  }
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
    setBanner(null);
    var stored = document.getElementById('sitemap-data');
    var current = null;
    try {
      current = stored ? JSON.parse(stored.textContent || '{}').revision || null : null;
    } catch {
      // Unparseable embedded payload: treat the revision as unknown so any
      // announced revision triggers a reload.
    }
    if (data && data.revision && data.revision !== current) window.location.reload();
  });
  source.onerror = function () {
    setBanner('Live connection lost. The displayed review may be stale; reload to reconnect.');
  };
})();
