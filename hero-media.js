/* Preserve the original responsive heroes; the approved film expires at Belgian midnight. */
(() => {
  const videos = [...document.querySelectorAll('.hero-video[data-video-src]')];
  if (!videos.length) return;
  const mobile = window.matchMedia('(max-width: 768px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const connection = navigator.connection;
  const hero = document.querySelector('.section_hero');
  const holiday = document.getElementById('holidayHero');
  const holidayVideo = document.getElementById('holidayHeroVideo');
  // 11 January 2027, 00:00 in Belgium = 10 January 2027, 23:00 UTC.
  const holidayEndsAt = Date.parse('2027-01-11T00:00:00+01:00');
  const maxCheckDelay = 6 * 60 * 60 * 1000;
  let holidayExpired = false;
  let holidayActive = null;
  let expiryTimer;

  function isHolidayActive() {
    if (Date.now() >= holidayEndsAt) holidayExpired = true;
    return Boolean(hero && holiday && holidayVideo) && !holidayExpired;
  }

  function stopVideo(video) {
    video.pause();
    if (video.hasAttribute('src')) {
      video.removeAttribute('src');
      video.load();
    }
  }

  function updateHoliday(active) {
    if (holiday && holidayVideo && hero) {
      hero.classList.toggle('has-holiday-video', active);
      holiday.hidden = !active;
      if (active) {
        if (!holidayVideo.hasAttribute('poster')) {
          holidayVideo.setAttribute('poster', holidayVideo.dataset.holidayPoster);
        }
        if (!holidayVideo.hasAttribute('src')) {
          holidayVideo.src = holidayVideo.dataset.holidaySrc;
        }
        // Native controls start the film only after the visitor chooses to play it.
      } else {
        stopVideo(holidayVideo);
        holidayVideo.removeAttribute('poster');
      }
    }
    if (holidayActive !== active) {
      holidayActive = active;
      // Existing GSAP triggers need the updated in-flow hero dimensions.
      window.requestAnimationFrame(() => {
        if (window.ScrollTrigger && typeof window.ScrollTrigger.refresh === 'function') {
          window.ScrollTrigger.refresh();
        }
      });
    }
  }

  function updateVideo() {
    const active = isHolidayActive();
    updateHoliday(active);
    const activeId = mobile.matches ? 'homeHeroMobile' : 'homeHeroDesktop';
    const stillImage = reducedMotion.matches || Boolean(connection && connection.saveData);
    videos.forEach(video => {
      if (active || video.id !== activeId || stillImage) {
        stopVideo(video);
        return;
      }
      if (!video.hasAttribute('src')) {
        video.src = video.dataset.videoSrc;
        video.load();
      }
      video.muted = true;
      const playing = video.play();
      if (playing && typeof playing.catch === 'function') playing.catch(() => {});
    });
  }

  function refreshMedia() {
    window.clearTimeout(expiryTimer);
    updateVideo();
    if (holidayActive) {
      // Recheck long periods in bounded steps; setTimeout overflows beyond ~24.8 days.
      const remaining = holidayEndsAt - Date.now();
      expiryTimer = window.setTimeout(refreshMedia, Math.min(maxCheckDelay, Math.max(1, remaining)));
    }
  }

  [mobile, reducedMotion].forEach(query => {
    if (query.addEventListener) query.addEventListener('change', refreshMedia);
    else if (query.addListener) query.addListener(refreshMedia);
  });
  if (connection && connection.addEventListener) connection.addEventListener('change', refreshMedia);
  // Background tabs and BFCache can suspend timers. Re-evaluate when the visitor returns.
  window.addEventListener('focus', refreshMedia);
  window.addEventListener('pageshow', refreshMedia);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refreshMedia();
  });
  if (holidayVideo) {
    holidayVideo.addEventListener('play', () => {
      if (!isHolidayActive()) refreshMedia();
    });
  }
  refreshMedia();
})();
