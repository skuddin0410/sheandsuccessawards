// Shared behaviour for static pages: mobile menu, nomination labels, newsletter signup, cookie settings.
// Depends on site-config.js (window.SS_CONFIG, window.SSForms), loaded before this file.
(function () {
  'use strict';
  var cfg = window.SS_CONFIG || {};

  // ----- Nomination status labels -----
  var status = cfg.nominationStatus || 'closed';
  var label = status === 'open' ? 'Nominate now' : status === 'upcoming' ? 'Nominations opening soon' : 'Nominations closed';
  document.querySelectorAll('[data-nominate-label]').forEach(function (el) { el.textContent = label; });

  // ----- Mobile menu -----
  var toggle = document.querySelector('.menu-toggle');
  var mobileNav = document.getElementById('mobile-nav');
  if (toggle && mobileNav) {
    var setOpen = function (open) {
      mobileNav.hidden = !open;
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.textContent = open ? 'Close' : 'Menu';
    };
    toggle.addEventListener('click', function () { setOpen(mobileNav.hidden); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !mobileNav.hidden) { setOpen(false); toggle.focus(); }
    });
    window.matchMedia('(min-width: 1100px)').addEventListener('change', function (mq) { if (mq.matches) setOpen(false); });
  }

  // ----- Newsletter signup -----
  var form = document.getElementById('nl-form');
  if (form) {
    var email = document.getElementById('nl-email');
    var consent = document.getElementById('nl-consent');
    var hp = form.querySelector('[name="company_website"]');
    var btn = form.querySelector('button[type="submit"]');
    var msg = document.getElementById('nl-status');
    var say = function (text, state) { msg.textContent = text; msg.dataset.state = state || ''; };
    email.addEventListener('input', function () { email.setAttribute('aria-invalid', 'false'); });
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (!window.SSForms.validEmail(email.value)) {
        email.setAttribute('aria-invalid', 'true');
        return say('Enter a valid email address, like name@example.com.', 'error');
      }
      if (!consent.checked) return say('Please check the consent box so we can email you.', 'error');
      btn.disabled = true; btn.textContent = 'Sending…'; say('Subscribing…');
      try {
        await window.SSForms.submit('newsletter', {
          email: email.value.trim(), consent: true,
          consentText: 'I agree to receive email updates from She & Success Business Awards.',
          company_website: hp ? hp.value : ''
        });
        form.reset();
        say('Thank you for subscribing to She & Success Business Awards updates.', 'ok');
      } catch (err) {
        say(err.message || 'Something went wrong. Please try again.', 'error');
      } finally {
        btn.disabled = false; btn.textContent = 'Subscribe';
      }
    });
  }

  // ----- Cookie settings -----
  var backdrop = document.getElementById('ck-backdrop');
  if (backdrop) {
    var dialog = backdrop.querySelector('[role="dialog"]');
    var analytics = document.getElementById('ck-analytics');
    var lastFocus = null;
    var load = function () {
      try { var p = JSON.parse(localStorage.getItem('ss_cookie_prefs') || 'null'); analytics.checked = !!(p && p.analytics); } catch (x) {}
    };
    var open = function () { lastFocus = document.activeElement; load(); backdrop.hidden = false; dialog.focus(); };
    var close = function () { backdrop.hidden = true; if (lastFocus && lastFocus.focus) lastFocus.focus(); };
    window.SSOpenCookieSettings = open;
    document.querySelectorAll('[data-open-cookies]').forEach(function (b) { b.addEventListener('click', open); });
    backdrop.addEventListener('click', function (e) { if (e.target === backdrop) close(); });
    document.getElementById('ck-cancel').addEventListener('click', close);
    document.getElementById('ck-save').addEventListener('click', function () {
      try { localStorage.setItem('ss_cookie_prefs', JSON.stringify({ analytics: analytics.checked, savedAt: new Date().toISOString() })); } catch (x) {}
      window.dispatchEvent(new CustomEvent('ss:cookie-prefs', { detail: { analytics: analytics.checked } }));
      close();
    });
    document.addEventListener('keydown', function (e) {
      if (backdrop.hidden) return;
      if (e.key === 'Escape') return close();
      if (e.key === 'Tab') { // keep focus inside the modal
        var f = dialog.querySelectorAll('input:not([disabled]), button');
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === dialog)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }
})();
