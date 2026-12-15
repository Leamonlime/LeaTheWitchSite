/* ============================================================
   LEA THE WITCH — main.js — V3
   Slow. Deliberate. Nothing draws attention to itself.
   ============================================================ */

(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- navigation ---------- */

  var nav = document.getElementById('siteNav');
  if (nav) {
    var onNavScroll = function () {
      nav.classList.toggle('is-scrolled', window.scrollY > 24);
    };
    window.addEventListener('scroll', onNavScroll, { passive: true });
    onNavScroll();
  }

  var toggle = document.getElementById('navToggle');
  var drawer = document.getElementById('navDrawer');
  if (toggle && drawer) {
    var setDrawer = function (open) {
      drawer.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
      document.body.classList.toggle('drawer-locked', open);
    };
    toggle.addEventListener('click', function () {
      setDrawer(!drawer.classList.contains('is-open'));
    });
    drawer.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setDrawer(false); });
    });
  }

  /* ---------- scroll reveal ---------- */

  // stagger children within a group by 120ms
  document.querySelectorAll('[data-reveal-group]').forEach(function (group) {
    group.querySelectorAll('.reveal').forEach(function (el, i) {
      el.style.setProperty('--d', (i * 0.12) + 's');
    });
  });

  var revealables = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealables.forEach(function (el) { observer.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ---------- cut-out parallax — objects drift at ~0.4x scroll ---------- */

  var cutouts = document.querySelectorAll('.cutout');
  if (cutouts.length && !reduceMotion) {
    var ticking = false;
    var drift = function () {
      ticking = false;
      var vh = window.innerHeight;
      cutouts.forEach(function (el) {
        var host = el.parentElement;
        if (!host) return;
        var rect = host.getBoundingClientRect();
        var offset = rect.top + rect.height / 2 - vh / 2;
        el.style.setProperty('--drift', (offset * -0.12).toFixed(1) + 'px');
      });
    };
    var requestDrift = function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(drift);
      }
    };
    window.addEventListener('scroll', requestDrift, { passive: true });
    window.addEventListener('resize', requestDrift, { passive: true });
    drift();
  }

  /* ---------- staggered publishing + category filters ---------- */

  // Visitor's local date at midnight — good enough for a personal static site.
  function todayMidnight() {
    var d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }

  // A "YYYY-MM-DD" that is today or earlier counts as published. A missing or
  // malformed date is treated as published, so nothing hides by accident.
  function isPublished(dateStr) {
    if (!dateStr) return true;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
    if (!m) return true;
    return new Date(+m[1], +m[2] - 1, +m[3]) <= todayMidnight();
  }

  var gridCards = document.querySelectorAll('.grid-card');

  // A card is shown only if it matches the active category AND its publish
  // date has arrived — so a future post can never reappear via a filter click.
  function applyCardFilter(filter) {
    gridCards.forEach(function (card) {
      var matchCat = filter === 'all' || card.getAttribute('data-category') === filter;
      var visible = matchCat && isPublished(card.getAttribute('data-publish-date'));
      card.classList.toggle('is-filtered-out', !visible);
    });
  }

  var pills = document.querySelectorAll('.filter-pill');
  if (pills.length) {
    pills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        pills.forEach(function (p) { p.classList.remove('is-active'); });
        pill.classList.add('is-active');
        applyCardFilter(pill.getAttribute('data-filter'));
      });
    });
  }

  // Initial pass — hides any future-dated card on load, before any interaction.
  if (gridCards.length) {
    var activePill = document.querySelector('.filter-pill.is-active');
    applyCardFilter(activePill ? activePill.getAttribute('data-filter') : 'all');
  }

  /* ---------- cookie consent ---------- */

  // AdSense only loads after the visitor accepts cookies. Decline (or no
  // choice yet) means no Google ad script and no ad cookies.
  var ADSENSE_SRC = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5496226725237252';
  function loadAds() {
    if (document.querySelector('script[src^="https://pagead2.googlesyndication.com"]')) return;
    var s = document.createElement('script');
    s.async = true;
    s.src = ADSENSE_SRC;
    s.crossOrigin = 'anonymous';
    document.head.appendChild(s);
  }

  var stored = null;
  try { stored = window.localStorage.getItem('cookiesAccepted'); } catch (err) { /* private mode */ }
  if (stored === 'true') loadAds();

  var banner = document.getElementById('cookieBanner');
  if (banner) {
    if (stored === null) {
      banner.hidden = false;
    }
    banner.querySelectorAll('[data-cookie]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var accepted = btn.getAttribute('data-cookie') === 'accept';
        try { window.localStorage.setItem('cookiesAccepted', accepted ? 'true' : 'false'); } catch (err) { /* private mode */ }
        if (accepted) loadAds();
        banner.classList.add('is-dismissed');
        window.setTimeout(function () { banner.hidden = true; }, 550);
      });
    });
  }

  /* ---------- email signup (Kit) ---------- */

  // Built here so the wording lives in one place for every page's footer.
  // Posts straight to Kit, without loading Kit's own script.
  var SIGNUP = {
    action: 'https://app.kit.com/forms/10334939/subscriptions',
    heading: 'Welcome!',
    line: 'You\u2019ll get exclusive deals, product drops, and blog posts delivered straight to your inbox.',
    button: 'Subscribe',
    success: 'Thanks for signing up. Make sure you check your email to confirm your subscription.'
  };

  var footer = document.querySelector('.site-footer');
  if (footer) {
    var form = document.createElement('form');
    form.className = 'signup';
    form.id = 'signup';
    form.method = 'post';
    form.action = SIGNUP.action;

    var addText = function (tag, cls, text) {
      if (!text) return;
      var el = document.createElement(tag);
      el.className = cls;
      el.textContent = text;
      form.appendChild(el);
    };
    addText('h2', 'signup-heading', SIGNUP.heading);
    addText('p', 'signup-line', SIGNUP.line);

    var row = document.createElement('div');
    row.className = 'signup-row';
    var field = document.createElement('input');
    field.type = 'email';
    field.name = 'email_address';
    field.required = true;
    field.autocomplete = 'email';
    field.placeholder = 'Email address';
    field.setAttribute('aria-label', 'Email address');
    var submit = document.createElement('button');
    submit.type = 'submit';
    submit.className = 'btn-ghost';
    submit.textContent = SIGNUP.button;
    row.appendChild(field);
    row.appendChild(submit);
    form.appendChild(row);

    var status = document.createElement('p');
    status.className = 'signup-status';
    status.setAttribute('role', 'status');
    form.appendChild(status);
    footer.insertBefore(form, footer.firstChild);

    form.addEventListener('submit', function (e) {
      if (!window.fetch) return;
      e.preventDefault();
      submit.disabled = true;
      fetch(form.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form)
      }).then(function (res) { return res.json(); }).then(function (data) {
        if (data.status === 'success') {
          row.hidden = true;
          status.textContent = SIGNUP.success;
        } else if (data.status === 'quarantined' && data.url) {
          window.location.href = data.url; // Kit wants a human check first
        } else {
          throw new Error('signup failed');
        }
      }).catch(function () {
        submit.disabled = false;
        form.submit(); // fall back to Kit's own page, which explains the problem
      });
    });
  }

})();
