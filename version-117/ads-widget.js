(function () {
  'use strict';
  var key = '__newnewFullPageWidget';
  if (window[key]) return;
  if (window.location.pathname !== '/' && window.location.pathname !== '/index.html') return;

  // Skip optional advertising for self-identified search crawlers. The original
  // document, its links, and the site's access policy are the same for everyone.
  var agent = typeof navigator === 'undefined' ? '' : navigator.userAgent || '';
  if (/(?:^|[\s(;])(?:[a-z0-9_-]*(?:spider|crawler|bot)(?:-[a-z0-9_-]+)?|slurp|sogou\s+(?:web|inst|news|pic)\s+spider)(?=$|[\s/;),])/i.test(agent)) return;

  var host, frame, controller, stopped = false;
  var previousOverflow, previousPriority;

  function loadAnalytics() {
    var id = 'cd68761de84a5eae04157296e949df77';
    var marker = '__baiduAnalytics_' + id;
    if (window[marker]) return;
    var scripts = document.querySelectorAll('script[src]');
    for (var i = 0; i < scripts.length; i++) {
      var url = new URL(scripts[i].src, document.baseURI);
      if (url.hostname === 'hm.baidu.com' && url.pathname === '/hm.js' && url.search === '?' + id) {
        window[marker] = true;
        return;
      }
    }
    window[marker] = true;
    window._hmt = window._hmt || [];
    var hm = document.createElement('script');
    hm.async = true;
    hm.src = 'https://hm.baidu.com/hm.js?cd68761de84a5eae04157296e949df77';
    (document.head || document.documentElement).appendChild(hm);
  }

  async function resolveTarget() {
    controller = new AbortController();
    var timeout = setTimeout(function () { controller.abort(); }, 2500);
    try {
      var response = await fetch('/api/ad', { cache: 'no-store', credentials: 'same-origin', signal: controller.signal });
      if (!response.ok || response.status === 204) return null;
      var data = await response.json();
      if (!data || typeof data.url !== 'string') return null;
      var url = new URL(data.url);
      if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error('Invalid target');
      if (url.username || url.password || url.origin === window.location.origin) return null;
      if (window.location.protocol === 'https:' && url.protocol !== 'https:') return null;
      return url.href;
    } catch (error) {
      return null;
    } finally {
      clearTimeout(timeout);
    }
  }

  async function mount() {
    if (stopped || host) return;
    var target = await resolveTarget();
    if (stopped) return;
    if (!target) {
      window[key].destroy();
      return;
    }
    host = document.createElement('div');
    host.id = 'newnew-full-page-widget';
    host.style.cssText = 'all:initial!important;display:block!important;box-sizing:border-box!important;position:fixed!important;inset:0!important;width:100%!important;height:100%!important;z-index:2147483647!important;background:#fff!important;';
    var shadow = host.attachShadow({ mode: 'open' });
    // A cross-origin frame can fail without delivering a usable error to its parent.
    frame = document.createElement('iframe');
    frame.title = 'Advertisement';
    frame.style.cssText = 'display:block;width:100%;height:100%;border:0;background:#fff;';
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads allow-top-navigation-by-user-activation');
    frame.setAttribute('allow', 'fullscreen');
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.onerror = function () { if (window[key]) window[key].destroy(); };
    frame.src = target;
    shadow.appendChild(frame);
    previousOverflow = document.documentElement.style.getPropertyValue('overflow');
    previousPriority = document.documentElement.style.getPropertyPriority('overflow');
    document.documentElement.style.setProperty('overflow', 'hidden', 'important');
    document.documentElement.appendChild(host);
    document.addEventListener('keydown', dismiss);
    loadAnalytics();
  }

  function dismiss(event) {
    if (event.key === 'Escape' && window[key]) window[key].destroy();
  }

  window[key] = {
    getCurrentUrl: function () { return frame ? frame.src : null; },
    destroy: function () {
      stopped = true;
      if (controller) controller.abort();
      document.removeEventListener('DOMContentLoaded', mount);
      document.removeEventListener('keydown', dismiss);
      if (host) {
        host.remove();
        if (previousOverflow) document.documentElement.style.setProperty('overflow', previousOverflow, previousPriority);
        else document.documentElement.style.removeProperty('overflow');
      }
      frame = null;
      host = null;
      delete window[key];
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
})();
