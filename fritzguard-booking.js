(function () {
  'use strict';
  if (window.__fritzguardBookingInstalled) return;
  window.__fritzguardBookingInstalled = true;
  var restaurant = '381641';
  var origin = 'https://bookings.zenchef.com';
  var config = null;
  var readyWindow = null;
  var readyHref = null;

  function language() {
    var lang = document.documentElement.lang;
    return /^(en|fr|nl)$/.test(lang) ? lang : 'en';
  }
  function widget() { return window.ZenchefWidget || window.ZcWidget; }
  function validatedFrame() {
    var frame = document.querySelector('iframe[src^="https://bookings.zenchef.com/"]');
    if (!frame || !config || config.getAttribute('data-restaurant') !== restaurant) return null;
    try {
      var url = new URL(frame.src, window.location.href);
      if (url.origin !== origin || url.searchParams.get('rid') !== restaurant) return null;
      return { element: frame, url: url };
    } catch (e) { return null; }
  }
  function syncLanguage() {
    // The SDK may observe configuration changes and reload an active form.
    // Freeze its language for this page as soon as its loader exists.
    if (!config || document.getElementById('zenchef-sdk')) return;
    config.setAttribute('data-lang', language());
  }
  function installWidget() {
    // On phones, use Zenchef's full-page responsive flow instead of the SDK iframe.
    if (window.matchMedia('(max-width: 767px)').matches) return;
    config = document.querySelector('.zc-widget-config');
    if (!config) {
      config = document.createElement('div');
      config.className = 'zc-widget-config';
      config.setAttribute('data-restaurant', restaurant);
      config.setAttribute('data-open', 'false');
      config.setAttribute('data-hide-default-button', 'true');
      config.setAttribute('data-disable-gtm', 'true');
      config.setAttribute('data-disable-ga4', 'true');
      config.setAttribute('data-send-page-views', 'false');
      document.body.appendChild(config);
    }
    if (config.getAttribute('data-restaurant') !== restaurant) return;
    if (document.getElementById('zenchef-sdk')) return;
    config.setAttribute('data-lang', language());
    var script = document.createElement('script');
    script.id = 'zenchef-sdk';
    script.async = true;
    script.setAttribute('data-cookieconsent', 'ignore');
    script.src = 'https://sdk.zenchef.com/v1/sdk.min.js';
    document.head.appendChild(script);
  }
  window.addEventListener('message', function (event) {
    var frame = validatedFrame();
    if (!frame || event.origin !== origin || event.source !== frame.element.contentWindow ||
        !event.data || typeof event.data !== 'object') return;
    var data = event.data.data;
    if (event.data.type === 'widget-listening') {
      if (!data || (typeof data.rid !== 'string' && typeof data.rid !== 'number') ||
          String(data.rid) !== restaurant) return;
      readyWindow = frame.element.contentWindow;
      readyHref = frame.url.href;
      syncLanguage();
    }
    // Readiness/UI only: never forward booking-confirmation messages.
  });
  document.addEventListener('click', function (event) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
        (typeof event.button === 'number' && event.button !== 0)) return;
    var target = event.target;
    var link = target && typeof target.closest === 'function' && target.closest('a[data-google-maps-reserve]');
    if (!link || link.hasAttribute('download') ||
        (link.target && link.target !== '_self' && link.target !== '_blank')) return;
    var url;
    try { url = new URL(link.href, window.location.href); } catch (e) { return; }
    if ((url.hostname !== 'www.google.com' && url.hostname !== 'google.com') ||
        url.pathname !== '/maps/reserve/v/dine/c/KUP-glquwqE') return;
    if (window.matchMedia('(max-width: 767px)').matches) {
      event.preventDefault();
      var mobileUrl = new URL('/results', origin);
      mobileUrl.searchParams.set('rid', restaurant);
      mobileUrl.searchParams.set('lang', language());
      window.dispatchEvent(new CustomEvent('fritzguard-reservation-click', {
        detail: { provider: 'zenchef' }
      }));
      window.location.assign(mobileUrl.href);
      return;
    }
    syncLanguage();
    var api = widget();
    var frame = validatedFrame();
    // Keep an already initialized form, including its inputs and SDK language selector.
    // A site-language change must not redirect an otherwise ready booking off-site.
    if (!frame ||
        readyWindow !== frame.element.contentWindow || readyHref !== frame.url.href ||
        !api || typeof api.open !== 'function') return;
    try {
      api.open();
      if (typeof api.isOpened === 'function' && !api.isOpened()) return;
    } catch (e) { return; }
    event.preventDefault();
    window.dispatchEvent(new CustomEvent('fritzguard-reservation-click', {
      detail: { provider: 'zenchef' }
    }));
  });
  window.addEventListener('languageChanged', syncLanguage);
  if (document.readyState === 'complete') {
    installWidget();
  } else {
    // Deferred scripts can run while interactive, before translations initialize.
    document.addEventListener('DOMContentLoaded', installWidget, { once: true });
  }
})();

