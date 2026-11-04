/* Portfolio interactions · plain JS, no dependencies */
(function () {
  'use strict';

  var root = document.documentElement;
  var motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduceMotion = motionQuery.matches;
  motionQuery.addEventListener && motionQuery.addEventListener('change', function (e) { reduceMotion = e.matches; });

  /* ---------- Theme toggle ---------- */
  var themeBtn = document.getElementById('theme-toggle');
  var themeMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    var isLight = theme === 'light';
    themeBtn.setAttribute('aria-pressed', String(isLight));
    themeBtn.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
    if (themeMeta) themeMeta.setAttribute('content', isLight ? '#f6f7f2' : '#0b0d10');
  }
  applyTheme(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');

  themeBtn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    applyTheme(next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  /* ---------- Navbar: scrolled state ---------- */
  var nav = document.getElementById('nav');
  function onScroll() { nav.classList.toggle('is-scrolled', window.scrollY > 20); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  var burger = document.getElementById('nav-burger');
  var links = document.getElementById('nav-links');

  function setMenu(open) {
    links.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  burger.addEventListener('click', function () {
    setMenu(burger.getAttribute('aria-expanded') !== 'true');
  });
  links.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && links.classList.contains('is-open')) { setMenu(false); burger.focus(); }
  });

  /* ---------- Active section highlight ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav__link'));
  var sections = navLinks
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);

  function setActive(id) {
    navLinks.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }

  if ('IntersectionObserver' in window) {
    var sectionObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { sectionObs.observe(s); });

    // Clear highlight when back in the hero
    var heroObs = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) setActive('');
    }, { rootMargin: '-45% 0px -50% 0px' });
    heroObs.observe(document.getElementById('top'));
  }

  /* ---------- Hero intro ---------- */
  var hero = document.querySelector('.hero');
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { hero.classList.add('is-loaded'); });
  });

  /* ---------- Typing effect ---------- */
  var typedEl = document.getElementById('typed');
  var phrases = [
    'attendance trackers',
    'point-of-sale systems',
    'screenshot mockup tools',
    'photo-filter apps'
  ];

  if (typedEl && !reduceMotion) {
    var pi = 0, ci = phrases[0].length, deleting = true;
    typedEl.textContent = phrases[0];

    function tick() {
      var word = phrases[pi];
      if (deleting) {
        ci--;
        typedEl.textContent = word.slice(0, ci);
        if (ci === 0) { deleting = false; pi = (pi + 1) % phrases.length; }
        setTimeout(tick, 35);
      } else {
        word = phrases[pi];
        ci++;
        typedEl.textContent = word.slice(0, ci);
        if (ci === word.length) { deleting = true; setTimeout(tick, 2000); }
        else setTimeout(tick, 70);
      }
    }
    setTimeout(tick, 2600);
  }

  /* ---------- Scroll reveal ---------- */
  // Stagger tags inside each skill group
  document.querySelectorAll('.skill-group').forEach(function (group) {
    group.querySelectorAll('.tag').forEach(function (tag, i) { tag.style.setProperty('--i', i); });
  });
  // Stagger bento cards and skill cards
  ['.bento > .reveal', '.skills > .reveal', '.timeline > .reveal'].forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (el, i) {
      el.style.setProperty('--delay', (i * 0.07) + 's');
    });
  });

  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var revealObs = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        entry.target.querySelectorAll('[data-count]').forEach(countUp);
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { revealObs.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Count-up numbers ---------- */
  function countUp(el) {
    if (!el) return;
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    if (!target || target < 10) return; // small numbers just appear
    var start = null, dur = 1400;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + (p === 1 ? suffix : '');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- Project card glow + phone tilt ---------- */
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  document.querySelectorAll('.project').forEach(function (card) {
    var phone = card.querySelector('[data-tilt]');

    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');

      if (!phone || reduceMotion || !finePointer) return;
      var pr = phone.getBoundingClientRect();
      var x = (e.clientX - (pr.left + pr.width / 2)) / r.width;
      var y = (e.clientY - (pr.top + pr.height / 2)) / r.height;
      phone.classList.add('is-tilting');
      phone.style.setProperty('--ry', (x * 22).toFixed(2) + 'deg');
      phone.style.setProperty('--rx', (-y * 16).toFixed(2) + 'deg');
    });

    card.addEventListener('pointerleave', function () {
      if (!phone) return;
      phone.classList.remove('is-tilting');
      phone.style.setProperty('--rx', '0deg');
      phone.style.setProperty('--ry', '0deg');
    });
  });

  /* ---------- POS tablet slideshow ---------- */
  document.querySelectorAll('[data-slideshow]').forEach(function (screen) {
    var slides = Array.prototype.slice.call(screen.querySelectorAll('.slide'));
    var wrap = screen.closest('.tablet-wrap');
    var caption = wrap.querySelector('.slides-caption');
    var dotsBox = wrap.querySelector('.slides-dots');
    var current = 0, timer = null;

    var dots = slides.map(function (slide, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Show ' + slide.getAttribute('data-caption'));
      b.addEventListener('click', function () { show(i); restart(); });
      dotsBox.appendChild(b);
      return b;
    });

    function show(i) {
      current = i;
      slides.forEach(function (s, j) { s.classList.toggle('is-active', j === i); });
      dots.forEach(function (d, j) { d.setAttribute('aria-current', j === i ? 'true' : 'false'); });
      caption.textContent = slides[i].getAttribute('data-caption');
    }
    function restart() {
      clearInterval(timer);
      if (reduceMotion) return;
      timer = setInterval(function () { show((current + 1) % slides.length); }, 3800);
    }
    // Pause while hovered so people can look
    wrap.addEventListener('pointerenter', function () { clearInterval(timer); });
    wrap.addEventListener('pointerleave', restart);

    show(0);
    restart();
  });

  /* ---------- Copy email ---------- */
  var copyBtn = document.getElementById('copy-email');
  var copyStatus = document.getElementById('copy-status');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var email = copyBtn.getAttribute('data-email');
      var label = copyBtn.querySelector('.copy-label');
      function done(msg) {
        label.textContent = msg;
        copyStatus.textContent = msg;
        setTimeout(function () { label.textContent = 'Copy email'; copyStatus.textContent = ''; }, 2000);
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(function () { done('Copied!'); }, function () { done('Copy failed'); });
      } else {
        done('Copy failed');
      }
    });
  }

  /* ---------- Cursor spotlight + hero parallax ---------- */
  var spotlight = document.querySelector('.spotlight');
  var stack = document.getElementById('hero-stack');
  if (finePointer) {
    var raf = null, lastX = 0, lastY = 0;
    window.addEventListener('pointermove', function (e) {
      lastX = e.clientX; lastY = e.clientY;
      if (raf || reduceMotion) return;
      raf = requestAnimationFrame(function () {
        raf = null;
        if (spotlight) {
          spotlight.style.setProperty('--cx', lastX + 'px');
          spotlight.style.setProperty('--cy', lastY + 'px');
        }
        if (stack && window.scrollY < window.innerHeight) {
          var dx = (lastX / window.innerWidth - 0.5) * -24;
          var dy = (lastY / window.innerHeight - 0.5) * -18;
          stack.style.setProperty('--px', dx.toFixed(1) + 'px');
          stack.style.setProperty('--py', dy.toFixed(1) + 'px');
        }
      });
    }, { passive: true });
  }

  /* ---------- Dhaka local time ---------- */
  var timeEl = document.getElementById('local-time');
  if (timeEl && window.Intl) {
    var fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dhaka' });
    var updateTime = function () { timeEl.textContent = fmt.format(new Date()); };
    updateTime();
    setInterval(updateTime, 30000);
  }

  /* ---------- Footer year ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
