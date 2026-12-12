(function () {
  'use strict';
  if (window.__fritzguardAnalyticsInstalled) return;
  window.__fritzguardAnalyticsInstalled = true;

  var id = 'G-EPY8RTQP0M';
  var scriptId = 'fritzguard-google-analytics';
  var configured = false;
  var loaderState = 'idle';
  var loaderAttempts = 0;
  var completedBookings = new Set();
  var layer = window.dataLayer = window.dataLayer || [];
  function queue() { layer.push(arguments); }
  function permitted() {
    return !!(window.Cookiebot && window.Cookiebot.consent && window.Cookiebot.consent.statistics === true);
  }
  function pageLocation() {
    var url = new URL(window.location.href);
    var clean = new URL(url.origin + url.pathname);
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_id', 'utm_content', 'utm_term', 'gclid', 'gbraid', 'wbraid'].forEach(function (key) {
      var value = url.searchParams.get(key);
      if (value && value.length <= 200 && !/[<>@\r\n]/.test(value)) clean.searchParams.set(key, value);
    });
    return clean.href;
  }
  function referrer() {
    try { var url = new URL(document.referrer); return url.origin + url.pathname; }
    catch (e) { return ''; }
  }
  function loadAnalytics() {
    if (!permitted() || loaderState === 'loading' || loaderState === 'ready' || loaderAttempts >= 2) return;
    // Keep an existing loader rather than inject another copy of the Google tag.
    if (document.getElementById(scriptId)) {
      loaderState = 'loading';
      return;
    }
    var script = document.createElement('script');
    script.async = true;
    script.id = scriptId;
    script.setAttribute('data-cookieconsent', 'statistics');
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    loaderAttempts += 1;
    loaderState = 'loading';
    script.onload = function () { loaderState = 'ready'; };
    script.onerror = function () {
      loaderState = 'failed';
      if (script.parentNode) script.parentNode.removeChild(script);
      // Retry only on a later consented event, never from this error handler.
    };
    try { document.head.appendChild(script); }
    catch (e) { script.onerror(); }
  }
  function syncConsent() {
    var allowed = permitted();
    window['ga-disable-' + id] = !allowed;
    if (!allowed) {
      completedBookings.clear();
      return;
    }
    if (!configured) {
      configured = true;
      queue('js', new Date());
      queue('config', id, {
        groups: 'fritzguard_owned',
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        page_location: pageLocation(),
        page_referrer: referrer()
      });
    }
    loadAnalytics();
  }
  function track(name, provider) {
    if (!permitted()) return false;
    syncConsent();
    // Only fixed parameters are sent; SDK booking and guest details stay local.
    queue('event', name, {
      send_to: id,
      restaurant_id: '381641',
      booking_provider: provider,
      page_location: pageLocation(),
      page_referrer: referrer()
    });
    return true;
  }
  function bookingKey(event) {
    var value = event && event.detail && event.detail.bookingId;
    if (typeof value === 'number') {
      return Number.isSafeInteger(value) && value > 0 ? String(value) : null;
    }
    if (typeof value !== 'string') return null;
    value = value.trim();
    // Accept a bounded opaque identifier, never coerce objects or guest details.
    return /^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/.test(value) && value !== '0' ? value : null;
  }
  ['CookiebotOnConsentReady', 'CookiebotOnAccept', 'CookiebotOnDecline'].forEach(function (name) {
    window.addEventListener(name, syncConsent);
  });
  window.addEventListener('zc-widget-opened', function () { track('reservation_widget_open', 'zenchef'); });
  window.addEventListener('zc-widget-calendar-opened', function () { track('reservation_calendar_open', 'zenchef'); });
  window.addEventListener('zc-widget-booking-completed', function (event) {
    if (!permitted()) return;
    // Zenchef documents bookingId on this callback. It is never sent or persisted.
    var key = bookingKey(event);
    // A documented completion carries bookingId. Ignore incomplete signals rather
    // than count unidentifiable, undeduplicated confirmations.
    if (key === null || completedBookings.has(key)) return;
    if (track('reservation_confirmed', 'zenchef')) completedBookings.add(key);
  });
  window.addEventListener('fritzguard-reservation-click', function (event) {
    var provider = event && event.detail && event.detail.provider;
    if (provider === 'zenchef' || provider === 'google_reserve') track('reservation_click', provider);
  });
  document.addEventListener('click', function (event) {
    // The booking router already reports successful on-site SDK openings.
    if (event.defaultPrevented) return;
    var target = event.target;
    var link = target && typeof target.closest === 'function' && target.closest('a[href]');
    if (!link) return;
    var url;
    try { url = new URL(link.href, window.location.href); } catch (e) { return; }
    if ((url.hostname === 'www.google.com' || url.hostname === 'google.com') && url.pathname.indexOf('/maps/reserve/') === 0) {
      track('reservation_click', 'google_reserve');
    }
  });
  syncConsent();
})();
