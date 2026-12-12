/* ==========================================================================
   KRIZTLE — Biodegradable Bottle Launching Ceremony · Digital Invitation
   script.js  (vanilla JavaScript, no dependencies, no build step)

   Everything you are likely to edit lives in CONFIG below.
   ========================================================================== */

'use strict';

/* --------------------------------------------------------------------------
   CONFIGURATION
   -------------------------------------------------------------------------- */
const CONFIG = {
  event: {
    title: 'KRIZTLE - Biodegradable Bottle Launching Ceremony (PLA 1000 ML)',
    tagline: 'An Innovative Step Towards a Greener Tomorrow!',
    // 12:00 PM India Standard Time, Monday 14 December 2026
    startISO: '2026-12-14T12:00:00+05:30',
    timezone: 'Asia/Kolkata',
    uid: 'kriztle-launching-ceremony-20261214@kriztle.in',
    // Deliberately no end time: the invitation does not state one.
    reminderMinutesBefore: 60,
    completeMessage: 'The Launching Ceremony Has Begun.'
  },

  venue: {
    name: 'KRIZTLE Universe LLP',
    line: 'Company Compound',
    // Decoded from the venue QR code printed on the original invitation PDF.
    // It is a short link; once you know the direct Google Maps address you may
    // paste it here instead (e.g. https://maps.app.goo.gl/xxxx). Leave '' to
    // disable every "Get Directions" button.
    directionsUrl: 'https://scan.page/glHkS7'
  },

  // Public address of the deployed invitation. Leave '' to use the address the
  // page is currently opened at (recommended once the site is live).
  siteUrl: 'https://kriztle.vercel.app/',

  contact: {
    phones: [
      { label: '+91 8921042849', tel: '+918921042849' },
      { label: '+91 9947777140', tel: '+919947777140' }
    ],
    email: 'corporateenquiry@kriztle.in',
    website: 'https://kriztle.in',
    websiteLabel: 'kriztle.in'
  },

  share: {
    title: 'KRIZTLE | Biodegradable Bottle Launching Ceremony',
    // {url} is replaced with the invitation address.
    lines: [
      'You are cordially invited to the KRIZTLE Biodegradable Bottle Launching Ceremony \u2014 PLA 1000 ML.',
      '',
      'Monday, 14 December 2026 | 12:00 PM',
      '',
      'KRIZTLE Universe LLP, Company Compound.',
      '',
      'Join us as we take an innovative step towards a greener tomorrow.',
      '',
      'View the invitation: {url}'
    ]
  },

  music: {
    volume: 0.5,       // 0 to 1
    fadeMs: 1200       // fade in / out when toggled
  },

  openingVideo: {
    enabled: true,
    src: 'assets/video/opening-video.mp4',
    // Optional still shown until the first frame is ready, e.g. 'assets/video/first-frame.webp'.
    // Leave '' if you have not created it (an emerald leaf background is used instead).
    poster: '',
    sessionKey: 'kriztle-intro-seen',
    startTimeoutMs: 5000,     // give up if playback has not begun by then
    maxDurationMs: 60000,     // hard stop so a visitor can never be trapped
    fadeMs: 900,              // must match --dur in style.css
    coverTolerance: 0.12      // use "cover" only when video and screen shapes differ by less than 12%
  }
};


/* --------------------------------------------------------------------------
   SMALL HELPERS
   -------------------------------------------------------------------------- */
const $  = (selector, scope) => (scope || document).querySelector(selector);
const $$ = (selector, scope) => Array.from((scope || document).querySelectorAll(selector));
const html = document.documentElement;

const prefersReducedMotion = () =>
  !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

function storageGet(key) {
  try { return window.sessionStorage.getItem(key); } catch (e) { return null; }
}
function storageSet(key, value) {
  try { window.sessionStorage.setItem(key, value); } catch (e) { /* private mode: ignore */ }
}

function getInvitationUrl() {
  if (CONFIG.siteUrl) return CONFIG.siteUrl;
  return window.location.href.split('#')[0].split('?')[0];
}

function buildShareMessage() {
  return CONFIG.share.lines.join('\n').replace('{url}', getInvitationUrl());
}

let toastTimer = null;
function showToast(message) {
  const toast = $('#toast');
  if (!toast) return;
  window.clearTimeout(toastTimer);
  toast.classList.remove('is-visible');
  toast.textContent = '';
  // Re-setting the text on the next frame makes screen readers announce it every time.
  window.requestAnimationFrame(function () {
    toast.textContent = message;
    toast.classList.add('is-visible');
  });
  toastTimer = window.setTimeout(function () { toast.classList.remove('is-visible'); }, 3400);
}

/** Make the page behind the opening film / dialog unreachable by keyboard and screen readers. */
function setBackgroundInert(isInert) {
  ['main', '.site-nav', '.site-footer', '.fab', '.music-btn'].forEach(function (selector) {
    $$(selector).forEach(function (el) {
      if (isInert) { el.setAttribute('inert', ''); } else { el.removeAttribute('inert'); }
    });
  });
}


/* --------------------------------------------------------------------------
   OPENING VIDEO
   -------------------------------------------------------------------------- */
let introState = { done: false, timers: [] };

function startHeroAnimations() {
  html.classList.add('hero-ready');
}

function initOpeningVideo() {
  const cfg = CONFIG.openingVideo;
  const overlay = $('#intro');
  const video = $('#intro-video');
  const skipBtn = $('#intro-skip');
  const soundBtn = $('#intro-sound');

  const forceReplay = /[?&]intro=1(?:&|$)/.test(window.location.search);
  const alreadySeen = !!storageGet(cfg.sessionKey) && !forceReplay;
  const shouldPlay = cfg.enabled && overlay && video && !alreadySeen && !prefersReducedMotion() &&
                     (!window.location.hash || forceReplay);

  if (!shouldPlay) {
    html.classList.remove('intro-pending', 'intro-active');
    if (overlay) overlay.hidden = true;
    startHeroAnimations();
    document.dispatchEvent(new Event('kriztle:intro-done'));
    return;
  }

  overlay.hidden = false;
  html.classList.remove('intro-pending');
  html.classList.add('intro-active');
  setBackgroundInert(true);

  video.muted = true;
  video.defaultMuted = true;
  video.loop = false;
  video.playsInline = true;
  video.setAttribute('playsinline', '');
  if (cfg.poster) video.poster = cfg.poster;

  let started = false;

  const startTimer = window.setTimeout(function () {
    if (!started) closeOpeningVideo({ instant: true });
  }, cfg.startTimeoutMs);
  const maxTimer = window.setTimeout(function () { closeOpeningVideo(); }, cfg.maxDurationMs);
  introState.timers.push(startTimer, maxTimer);

  video.addEventListener('loadedmetadata', function () {
    if (!video.videoWidth || !video.videoHeight) return;
    const videoShape = video.videoWidth / video.videoHeight;
    const screenShape = window.innerWidth / window.innerHeight;
    const difference = Math.abs(videoShape / screenShape - 1);
    video.dataset.fit = difference <= cfg.coverTolerance ? 'cover' : 'contain';
  });

  video.addEventListener('playing', function () {
    started = true;
    window.clearTimeout(startTimer);
    overlay.classList.add('is-playing');
    video.removeAttribute('aria-hidden');
    if (skipBtn) skipBtn.focus({ preventScroll: true });
  }, { once: true });

  video.addEventListener('ended', function () { closeOpeningVideo(); }, { once: true });

  // Missing or unplayable file: leave quietly (instantly if nothing was ever shown).
  video.addEventListener('error', function () { closeOpeningVideo({ instant: !started }); });

  if (skipBtn) skipBtn.addEventListener('click', function () { closeOpeningVideo(); });

  if (soundBtn) {
    soundBtn.addEventListener('click', function () {
      video.muted = !video.muted;
      soundBtn.setAttribute('aria-pressed', String(!video.muted));
      soundBtn.setAttribute('aria-label', video.muted ? 'Turn sound on' : 'Turn sound off');
    });
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !introState.done && html.classList.contains('intro-active')) {
      closeOpeningVideo();
    }
  });

  try {
    video.src = cfg.src;
    video.load();
    const attempt = video.play();
    if (attempt && typeof attempt.catch === 'function') {
      attempt.catch(function () { closeOpeningVideo({ instant: true }); });   // autoplay blocked
    }
  } catch (err) {
    closeOpeningVideo({ instant: true });
  }
}

function closeOpeningVideo(options) {
  if (introState.done) return;
  introState.done = true;

  const cfg = CONFIG.openingVideo;
  const instant = !!(options && options.instant);
  const overlay = $('#intro');
  const video = $('#intro-video');

  introState.timers.forEach(function (id) { window.clearTimeout(id); });
  introState.timers = [];
  storageSet(cfg.sessionKey, '1');

  const finish = function () {
    if (overlay) overlay.hidden = true;
    html.classList.remove('intro-pending', 'intro-active');
    setBackgroundInert(false);
    if (video) {
      try { video.pause(); video.removeAttribute('src'); video.load(); } catch (e) { /* ignore */ }
    }
    startHeroAnimations();
    document.dispatchEvent(new Event('kriztle:intro-done'));
  };

  if (!overlay || instant || prefersReducedMotion()) {
    finish();
    return;
  }

  overlay.classList.add('is-closing');
  // Start the hero's staggered entrance just as the overlay becomes transparent.
  window.setTimeout(startHeroAnimations, Math.round(cfg.fadeMs * 0.45));
  window.setTimeout(finish, cfg.fadeMs);
}


/* --------------------------------------------------------------------------
   COUNTDOWN
   -------------------------------------------------------------------------- */
function initCountdown() {
  const wrap = $('#countdown');
  if (!wrap) return;

  const els = {
    days: $('#cd-days'), hours: $('#cd-hours'),
    minutes: $('#cd-minutes'), seconds: $('#cd-seconds')
  };
  const done = $('#countdown-done');
  const srText = $('#countdown-sr');
  const target = new Date(CONFIG.event.startISO).getTime();
  if (isNaN(target)) return;

  const pad = function (n) { return String(n).padStart(2, '0'); };
  let timer = null;
  let lastAnnouncedMinute = -1;

  function showComplete() {
    wrap.classList.add('is-complete');
    wrap.removeAttribute('role');
    wrap.setAttribute('aria-label', CONFIG.event.completeMessage);
    if (done) { done.textContent = CONFIG.event.completeMessage; done.hidden = false; }
    if (srText) srText.textContent = CONFIG.event.completeMessage;
  }

  function tick() {
    const remaining = target - Date.now();

    if (remaining <= 0) {
      window.clearTimeout(timer);
      showComplete();
      return;
    }

    const totalSeconds = Math.floor(remaining / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (els.days) els.days.textContent = pad(days);
    if (els.hours) els.hours.textContent = pad(hours);
    if (els.minutes) els.minutes.textContent = pad(minutes);
    if (els.seconds) els.seconds.textContent = pad(seconds);

    // Screen readers get one calm update a minute instead of one every second.
    const minuteStamp = Math.floor(totalSeconds / 60);
    if (srText && minuteStamp !== lastAnnouncedMinute) {
      lastAnnouncedMinute = minuteStamp;
      srText.textContent = days + ' days, ' + hours + ' hours and ' + minutes + ' minutes remaining.';
    }

    // Aim the next tick at the start of the next wall-clock second to avoid drift.
    timer = window.setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
  }

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && !wrap.classList.contains('is-complete')) {
      window.clearTimeout(timer);
      tick();
    }
  });

  tick();
}


/* --------------------------------------------------------------------------
   SCROLL ANIMATIONS
   -------------------------------------------------------------------------- */
function initScrollAnimations() {
  const targets = $$('[data-reveal], .timeline, .botanical').filter(function (el) {
    return !el.closest('.hero');            // hero is choreographed after the opening film
  });

  if (!('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  targets.forEach(function (el) {
    // The long timeline only needs a sliver to be in view before its spine starts drawing.
    if (el.classList.contains('timeline')) {
      new IntersectionObserver(function (entries, obs) {
        if (entries[0].isIntersecting) { el.classList.add('is-visible'); obs.disconnect(); }
      }, { threshold: 0.02 }).observe(el);
    } else {
      observer.observe(el);
    }
  });
}


/* --------------------------------------------------------------------------
   NAVIGATION
   -------------------------------------------------------------------------- */
function initNavigation() {
  const sentinel = $('#hero-end');
  const body = document.body;

  if (sentinel && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      const entry = entries[0];
      const pastHero = !entry.isIntersecting && entry.boundingClientRect.top < 0;
      body.classList.toggle('nav-visible', pastHero);
    }).observe(sentinel);
  } else {
    body.classList.add('nav-visible');
  }

  // Mark the section currently in view in the nav
  const navLinks = $$('.site-nav__links a[href^="#"]');
  if (navLinks.length && 'IntersectionObserver' in window) {
    const map = {};
    navLinks.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    const spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        const link = map[entry.target.id];
        if (link) {
          if (entry.isIntersecting) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        }
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    Object.keys(map).forEach(function (id) {
      const section = document.getElementById(id);
      if (section) spy.observe(section);
    });
  }

  // Keyboard users land on the section they chose, not just near it
  $$('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function () {
      const id = link.getAttribute('href').slice(1);
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      window.setTimeout(function () { target.focus({ preventScroll: true }); }, 400);
    });
  });
}

function initScrollProgress() {
  const bar = $('#scroll-progress-bar');
  if (!bar) return;
  let ticking = false;

  function update() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
    bar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    ticking = false;
  }
  function request() {
    if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
  }

  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  update();
}


/* --------------------------------------------------------------------------
   PARALLAX (nature transition)
   -------------------------------------------------------------------------- */
function initParallax() {
  const section = $('#nature');
  const layer = $('#nature-bg');
  if (!section || !layer || prefersReducedMotion()) return;

  let visible = false;
  let ticking = false;

  function update() {
    ticking = false;
    if (!visible) return;
    const rect = section.getBoundingClientRect();
    const viewportCentre = window.innerHeight / 2;
    const sectionCentre = rect.top + rect.height / 2;
    const limit = rect.height * 0.12;                     // layer overhangs by 12% each side
    const shift = Math.max(-limit, Math.min(limit, (viewportCentre - sectionCentre) * 0.16));
    layer.style.transform = 'translate3d(0,' + shift.toFixed(1) + 'px,0)';
  }
  function request() {
    if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) request();
    }, { rootMargin: '10% 0px 10% 0px' }).observe(section);
  } else {
    visible = true;
  }

  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  request();
}


/* --------------------------------------------------------------------------
   CALENDAR (.ics)
   -------------------------------------------------------------------------- */
function icsEscape(text) {
  return String(text).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}
function icsFold(line) {
  // RFC 5545: lines are folded at 75 octets; our text is ASCII so characters == octets.
  if (line.length <= 74) return line;
  const parts = [line.slice(0, 74)];
  for (let i = 74; i < line.length; i += 73) parts.push(' ' + line.slice(i, i + 73));
  return parts.join('\r\n');
}
function icsDate(date) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function downloadCalendarEvent() {
  const ev = CONFIG.event;
  const venue = CONFIG.venue;
  const start = new Date(ev.startISO);
  if (isNaN(start.getTime())) { showToast('Sorry, the calendar file could not be created.'); return; }

  const location = venue.name + ', ' + venue.line;
  const descriptionParts = [
    ev.tagline,
    'Monday, 14 December 2026 at 12:00 PM IST',
    'Venue: ' + location + '.'
  ];
  if (venue.directionsUrl) descriptionParts.push('Directions: ' + venue.directionsUrl);
  const inviteUrl = getInvitationUrl();
  if (/^https?:/i.test(inviteUrl)) descriptionParts.push('Invitation: ' + inviteUrl);

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//KRIZTLE Universe LLP//Launching Ceremony Invitation//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    'UID:' + ev.uid,
    'DTSTAMP:' + icsDate(new Date()),
    'DTSTART:' + icsDate(start),                 // stored in UTC: 12:00 IST = 06:30Z
    'SUMMARY:' + icsEscape(ev.title),
    'DESCRIPTION:' + icsEscape(descriptionParts.join('\n')),
    'LOCATION:' + icsEscape(location),
    'STATUS:CONFIRMED',
    'TRANSP:OPAQUE'
  ];
  if (/^https?:/i.test(inviteUrl)) lines.push('URL:' + inviteUrl);
  if (ev.reminderMinutesBefore > 0) {
    lines.push(
      'BEGIN:VALARM',
      'TRIGGER:-PT' + ev.reminderMinutesBefore + 'M',
      'ACTION:DISPLAY',
      'DESCRIPTION:' + icsEscape('KRIZTLE Launching Ceremony begins soon'),
      'END:VALARM'
    );
  }
  lines.push('END:VEVENT', 'END:VCALENDAR');

  const content = lines.map(icsFold).join('\r\n') + '\r\n';

  try {
    const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'KRIZTLE-Launching-Ceremony.ics';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    showToast('Calendar event downloaded');
  } catch (err) {
    showToast('Sorry, the calendar file could not be created.');
  }
}


/* --------------------------------------------------------------------------
   SHARING
   -------------------------------------------------------------------------- */
let lastFocusBeforePanel = null;

function openSharePanel() {
  const panel = $('#share-panel');
  if (!panel) return;
  const whatsapp = $('#share-whatsapp');
  if (whatsapp) whatsapp.href = 'https://wa.me/?text=' + encodeURIComponent(buildShareMessage());

  lastFocusBeforePanel = document.activeElement;
  panel.hidden = false;
  setBackgroundInert(true);
  const first = $('#share-whatsapp', panel);
  if (first) first.focus();
}

function closeSharePanel() {
  const panel = $('#share-panel');
  if (!panel || panel.hidden) return;
  panel.hidden = true;
  setBackgroundInert(false);
  if (lastFocusBeforePanel && typeof lastFocusBeforePanel.focus === 'function') {
    lastFocusBeforePanel.focus({ preventScroll: true });
  }
}

async function shareInvitation() {
  const message = buildShareMessage();

  if (navigator.share) {
    try {
      // The invitation address is already inside the message text, so no separate url field
      // (some apps would otherwise paste it twice).
      await navigator.share({ title: CONFIG.share.title, text: message });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;          // visitor closed the share sheet
      /* any other failure: fall through to the manual options */
    }
  }
  openSharePanel();
}

async function copyInvitationLink() {
  const url = getInvitationUrl();
  let copied = false;

  if (navigator.clipboard && window.isSecureContext) {
    try { await navigator.clipboard.writeText(url); copied = true; } catch (err) { copied = false; }
  }
  if (!copied) {
    const field = document.createElement('textarea');
    field.value = url;
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;';
    document.body.appendChild(field);
    field.select();
    field.setSelectionRange(0, url.length);
    try { copied = document.execCommand('copy'); } catch (err) { copied = false; }
    document.body.removeChild(field);
  }

  showToast(copied ? 'Invitation link copied' : 'Could not copy automatically. Link: ' + url);
}

function initSharing() {
  $$('[data-action="share"]').forEach(function (btn) {
    btn.addEventListener('click', shareInvitation);
  });
  $$('[data-action="calendar"]').forEach(function (btn) {
    btn.addEventListener('click', downloadCalendarEvent);
  });

  const copyBtn = $('#share-copy');
  if (copyBtn) {
    copyBtn.addEventListener('click', async function () {
      await copyInvitationLink();
      closeSharePanel();
    });
  }
  const whatsapp = $('#share-whatsapp');
  if (whatsapp) whatsapp.addEventListener('click', function () { window.setTimeout(closeSharePanel, 150); });

  $$('[data-share-close]').forEach(function (el) { el.addEventListener('click', closeSharePanel); });

  document.addEventListener('keydown', function (event) {
    const panel = $('#share-panel');
    if (!panel || panel.hidden) return;
    if (event.key === 'Escape') { closeSharePanel(); return; }
    if (event.key === 'Tab') {                                // keep focus inside the dialog
      const focusable = $$('a[href], button:not([disabled])', panel).filter(function (el) { return el.offsetParent !== null; });
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
}


/* --------------------------------------------------------------------------
   BACKGROUND MUSIC
   Browsers do not allow sound to start by itself, so it begins when a guest taps the button.
   -------------------------------------------------------------------------- */
const MUSIC_KEY = 'kriztle-music';

function initMusic() {
  const audio = $('#bg-music');
  const btn = $('#music-btn');
  if (!audio || !btn) return;

  const target = Math.min(Math.max(CONFIG.music.volume, 0), 1);
  let fadeTimer = null;
  let wantsPlaying = false;       // what the guest asked for
  let pausedByTab = false;        // paused only because the tab was hidden

  function setUi(on) {
    btn.setAttribute('aria-pressed', String(on));
    btn.setAttribute('aria-label', on ? 'Pause background music' : 'Play background music');
  }

  function fadeTo(level, done) {
    window.clearInterval(fadeTimer);
    const steps = 24;
    const stepMs = CONFIG.music.fadeMs / steps;
    const from = audio.volume;
    let i = 0;
    fadeTimer = window.setInterval(function () {
      i += 1;
      audio.volume = Math.min(Math.max(from + (level - from) * (i / steps), 0), 1);
      if (i >= steps) { window.clearInterval(fadeTimer); if (done) done(); }
    }, stepMs);
  }

  async function start(silent) {
    wantsPlaying = true;
    audio.volume = 0;
    try {
      await audio.play();
      setUi(true);
      fadeTo(target);
      disarmGestures();
      return true;
    } catch (err) {
      wantsPlaying = false;
      setUi(false);
      if (!silent) showToast('Sorry, the music could not be played.');
      return false;
    }
  }

  function stop() {
    wantsPlaying = false;
    setUi(false);
    fadeTo(0, function () { audio.pause(); });
  }

  btn.addEventListener('click', function () {
    if (wantsPlaying) {
      storageSet(MUSIC_KEY, 'off');          // guest chose silence: respect it for this visit
      stop();
    } else {
      storageSet(MUSIC_KEY, 'on');
      start(false);
    }
  });

  /* Automatic start. Browsers only allow sound after the guest has touched the page, so we
     try straight away and, if refused, start on the very first tap, click or key press. */
  const gestureEvents = ['pointerdown', 'touchend', 'click', 'keydown'];
  let armed = false;

  function onGesture(event) {
    if (event.target && event.target.closest && event.target.closest('.music-btn')) return;
    if (introIsShowing()) return;               // never talk over the opening film
    autoStart();
  }
  function armGestures() {
    if (armed) return;
    armed = true;
    gestureEvents.forEach(function (name) { document.addEventListener(name, onGesture, { passive: true }); });
  }
  function disarmGestures() {
    if (!armed) return;
    armed = false;
    gestureEvents.forEach(function (name) { document.removeEventListener(name, onGesture); });
  }
  function introIsShowing() {
    return html.classList.contains('intro-active') || html.classList.contains('intro-pending');
  }
  async function autoStart() {
    if (wantsPlaying || storageGet(MUSIC_KEY) === 'off') return;
    if (introIsShowing()) { armGestures(); return; }
    const ok = await start(true);
    if (!ok) armGestures();
  }

  document.addEventListener('kriztle:intro-done', autoStart);
  autoStart();

  // Never keep playing in a hidden tab
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && wantsPlaying && !audio.paused) {
      pausedByTab = true;
      audio.pause();
    } else if (!document.hidden && pausedByTab && wantsPlaying) {
      pausedByTab = false;
      audio.play().catch(function () { wantsPlaying = false; setUi(false); });
    }
  });

  audio.addEventListener('error', function () { wantsPlaying = false; setUi(false); });
  setUi(false);
}


/* --------------------------------------------------------------------------
   APPLY CONFIG TO THE PAGE (directions + contact links)
   -------------------------------------------------------------------------- */
function applyConfig() {
  $$('[data-directions]').forEach(function (a) {
    if (CONFIG.venue.directionsUrl) {
      a.href = CONFIG.venue.directionsUrl;
      a.removeAttribute('aria-disabled');
    } else {
      a.removeAttribute('href');
      a.setAttribute('aria-disabled', 'true');
      a.setAttribute('role', 'link');
      a.title = 'Directions will be available soon';
    }
  });

  const c = CONFIG.contact;
  const map = {
    phone1: c.phones[0] && { href: 'tel:' + c.phones[0].tel, text: c.phones[0].label },
    phone2: c.phones[1] && { href: 'tel:' + c.phones[1].tel, text: c.phones[1].label },
    email:  { href: 'mailto:' + c.email, text: c.email },
    website:{ href: c.website, text: c.websiteLabel }
  };
  Object.keys(map).forEach(function (key) {
    const info = map[key];
    const a = $('[data-contact="' + key + '"]');
    if (!a || !info) return;
    a.href = info.href;
    const label = $('span', a);
    if (label) label.textContent = info.text;
  });
}


/* --------------------------------------------------------------------------
   START
   -------------------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', function () {
  window.clearTimeout(window.__kzFailsafe);     // script.js is running: cancel the head-script failsafe

  applyConfig();
  initSharing();
  initNavigation();
  initScrollProgress();
  initScrollAnimations();
  initCountdown();
  initParallax();
  initMusic();
  initOpeningVideo();                           // last: it decides when the hero animates in
});
