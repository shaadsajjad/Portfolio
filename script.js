/* =========================================================
   Portfolio interactions
   - Works without any library (CSS fallbacks)
   - When GSAP + ScrollTrigger load and the visitor allows motion,
     the full motion layer switches on (html.motion)
   ========================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var hasGSAP = !!(window.gsap && window.ScrollTrigger);
  var motion = hasGSAP && !reduceMotion;
  var lenis = null;

  if (motion) {
    root.classList.add('motion');
    gsap.registerPlugin(ScrollTrigger);
  }

  /* =======================================================
     BASICS (always on)
     ======================================================= */

  /* ---------- Theme toggle ---------- */
  var themeBtn = document.getElementById('theme-toggle');
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    var isLight = theme === 'light';
    themeBtn.setAttribute('aria-pressed', String(isLight));
    themeBtn.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
    if (themeMeta) themeMeta.setAttribute('content', isLight ? '#f5f5f0' : '#07080a');
    document.dispatchEvent(new CustomEvent('themechange'));
  }
  applyTheme(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
  themeBtn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    applyTheme(next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  /* ---------- Navbar state + scroll progress ---------- */
  var nav = document.getElementById('nav');
  var progress = document.getElementById('progress');
  var lastY = window.scrollY;
  var ticking = false;
  function onScroll() {
    var y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 20);
    if (motion) {
      var menuOpen = burger.getAttribute('aria-expanded') === 'true';
      if (y > 300 && y > lastY + 4 && !menuOpen) nav.classList.add('is-hidden');
      else if (y < lastY - 4 || y <= 300) nav.classList.remove('is-hidden');
    }
    lastY = y;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });

  /* ---------- Mobile menu ---------- */
  var burger = document.getElementById('nav-burger');
  var links = document.getElementById('nav-links');
  function setMenu(open) {
    links.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) nav.classList.remove('is-hidden');
  }
  burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  links.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && links.classList.contains('is-open')) { setMenu(false); burger.focus(); }
  });
  onScroll();

  /* ---------- Active section highlight ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav__link'));
  function setActive(id) {
    navLinks.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  if ('IntersectionObserver' in window) {
    var sectionObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { if (entry.isIntersecting) setActive(entry.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(function (a) {
      var s = document.querySelector(a.getAttribute('href'));
      if (s) sectionObs.observe(s);
    });
    var heroObs = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) setActive('');
    }, { rootMargin: '-45% 0px -50% 0px' });
    heroObs.observe(document.getElementById('top'));
  }

  /* ---------- Typing effect ---------- */
  var typedEl = document.getElementById('typed');
  var phrases = ['attendance trackers', 'point-of-sale systems', 'screenshot mockup tools', 'photo-filter apps'];
  var typingStarted = false;
  function startTyping() {
    if (typingStarted || !typedEl || reduceMotion) return;
    typingStarted = true;
    var pi = 0, ci = phrases[0].length, deleting = true;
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
    setTimeout(tick, 1600);
  }

  /* ---------- Count-up numbers ---------- */
  function countUp(el) {
    if (!el || el.dataset.counted) return;
    el.dataset.counted = '1';
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    if (!target || target < 10 || reduceMotion) return;
    var start = null, dur = 1600;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(target * eased) + (p === 1 ? suffix : '');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- Scroll reveal (CSS-driven, IntersectionObserver) ---------- */
  document.querySelectorAll('.skill-group').forEach(function (group) {
    group.querySelectorAll('.tag').forEach(function (tag, i) { tag.style.setProperty('--i', i); });
  });
  ['.bento > .reveal', '.skills > .reveal', '.services > .reveal', '.timeline > .reveal'].forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (el, i) { el.style.setProperty('--delay', (i * 0.08) + 's'); });
  });

  // Elements the motion layer animates itself must not also use the CSS reveal
  if (motion) {
    document.querySelectorAll('[data-split], .project, .contact__card').forEach(function (el) {
      el.classList.remove('reveal');
    });
  }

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

  /* ---------- Project card glow + 3D tilt of screenshots ---------- */
  document.querySelectorAll('.project').forEach(function (card) {
    var tiltEl = card.querySelector('[data-tilt]');
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      if (!tiltEl || reduceMotion || !finePointer) return;
      var pr = tiltEl.getBoundingClientRect();
      var x = (e.clientX - (pr.left + pr.width / 2)) / r.width;
      var y = (e.clientY - (pr.top + pr.height / 2)) / r.height;
      tiltEl.classList.add('is-tilting');
      tiltEl.style.setProperty('--ry', (x * 22).toFixed(2) + 'deg');
      tiltEl.style.setProperty('--rx', (-y * 16).toFixed(2) + 'deg');
    });
    card.addEventListener('pointerleave', function () {
      if (!tiltEl) return;
      tiltEl.classList.remove('is-tilting');
      tiltEl.style.setProperty('--rx', '0deg');
      tiltEl.style.setProperty('--ry', '0deg');
    });
  });

  /* ---------- Tilt cards with glare ---------- */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll('[data-tilt-card]').forEach(function (card) {
      var glare = document.createElement('span');
      glare.className = 'tilt-glare';
      glare.setAttribute('aria-hidden', 'true');
      card.appendChild(glare);
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        card.style.transition = 'transform 0.15s ease-out, border-color 0.35s';
        card.style.transform = 'perspective(900px) rotateX(' + ((0.5 - py) * 8).toFixed(2) + 'deg) rotateY(' + ((px - 0.5) * 10).toFixed(2) + 'deg) translateZ(0)';
        card.style.setProperty('--gx', (px * 100) + '%');
        card.style.setProperty('--gy', (py * 100) + '%');
      });
      card.addEventListener('pointerleave', function () {
        card.style.transition = 'transform 0.8s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.35s';
        card.style.transform = '';
      });
    });
  }

  /* ---------- Cursor spotlight + hero parallax ---------- */
  var spotlight = document.querySelector('.spotlight');
  var stack = document.getElementById('hero-stack');
  if (finePointer && !reduceMotion) {
    var raf = null, px = 0, py = 0;
    window.addEventListener('pointermove', function (e) {
      px = e.clientX; py = e.clientY;
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = null;
        if (spotlight) {
          spotlight.style.setProperty('--cx', px + 'px');
          spotlight.style.setProperty('--cy', py + 'px');
        }
        if (stack && window.scrollY < window.innerHeight) {
          stack.style.setProperty('--px', ((px / window.innerWidth - 0.5) * -28).toFixed(1) + 'px');
          stack.style.setProperty('--py', ((py / window.innerHeight - 0.5) * -20).toFixed(1) + 'px');
        }
      });
    }, { passive: true });
  }

  /* ---------- Hero particle network (canvas) ---------- */
  (function particles() {
    var canvas = document.getElementById('hero-canvas');
    if (!canvas || reduceMotion || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var hero = document.getElementById('top');
    var w = 0, h = 0, dpr = 1, pts = [], rgb = '198,244,50';
    var mouse = { x: -9999, y: -9999 };
    var running = false, frame = null;

    function readColor() {
      rgb = root.getAttribute('data-theme') === 'light' ? '63,96,0' : '198,244,50';
    }
    function resize() {
      w = canvas.clientWidth; h = canvas.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.max(28, Math.min(100, Math.round((w * h) / 15000)));
      pts = [];
      for (var i = 0; i < count; i++) {
        pts.push({
          x: Math.random() * w, y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
          r: Math.random() * 1.6 + 0.6
        });
      }
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      var i, j, p, q, dx, dy, d2, d;
      for (i = 0; i < pts.length; i++) {
        p = pts[i];
        dx = p.x - mouse.x; dy = p.y - mouse.y; d2 = dx * dx + dy * dy;
        if (d2 < 22500) { // repel within 150px
          d = Math.sqrt(d2) || 1;
          p.vx += (dx / d) * 0.12; p.vy += (dy / d) * 0.12;
        }
        p.vx *= 0.985; p.vy *= 0.985;
        p.vx += (Math.random() - 0.5) * 0.02; p.vy += (Math.random() - 0.5) * 0.02;
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        p.x = Math.max(0, Math.min(w, p.x)); p.y = Math.max(0, Math.min(h, p.y));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + rgb + ',0.55)';
        ctx.fill();
      }
      for (i = 0; i < pts.length; i++) {
        p = pts[i];
        for (j = i + 1; j < pts.length; j++) {
          q = pts[j];
          dx = p.x - q.x; dy = p.y - q.y; d2 = dx * dx + dy * dy;
          if (d2 < 14400) {
            ctx.strokeStyle = 'rgba(' + rgb + ',' + ((1 - Math.sqrt(d2) / 120) * 0.22).toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        dx = p.x - mouse.x; dy = p.y - mouse.y; d2 = dx * dx + dy * dy;
        if (d2 < 40000) {
          ctx.strokeStyle = 'rgba(' + rgb + ',' + ((1 - Math.sqrt(d2) / 200) * 0.5).toFixed(3) + ')';
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
      }
      if (running) frame = requestAnimationFrame(draw);
    }
    function start() { if (!running) { running = true; frame = requestAnimationFrame(draw); } }
    function stop() { running = false; if (frame) cancelAnimationFrame(frame); }

    readColor(); resize();
    window.addEventListener('resize', resize);
    document.addEventListener('themechange', readColor);
    hero.addEventListener('pointermove', function (e) {
      var r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    hero.addEventListener('pointerleave', function () { mouse.x = mouse.y = -9999; });
    new IntersectionObserver(function (en) { en[0].isIntersecting ? start() : stop(); }).observe(hero);
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
  })();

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
    wrap.addEventListener('pointerenter', function () { clearInterval(timer); });
    wrap.addEventListener('pointerleave', restart);
    show(0); restart();
  });

  /* ---------- Copy email ---------- */
  var copyBtn = document.getElementById('copy-email');
  var copyStatus = document.getElementById('copy-status');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var email = copyBtn.getAttribute('data-email');
      var label = copyBtn.querySelector('.copy-label');
      function done(msg) {
        label.textContent = msg; copyStatus.textContent = msg;
        setTimeout(function () { label.textContent = 'Copy email'; copyStatus.textContent = ''; }, 2000);
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(function () { done('Copied!'); }, function () { done('Copy failed'); });
      } else { done('Copy failed'); }
    });
  }

  /* ---------- Dhaka local time ---------- */
  var timeEl = document.getElementById('local-time');
  if (timeEl && window.Intl) {
    var fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dhaka' });
    var updateTime = function () { timeEl.textContent = fmt.format(new Date()); };
    updateTime(); setInterval(updateTime, 30000);
  }

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* =======================================================
     FALLBACK (no GSAP or reduced motion)
     ======================================================= */
  var pl = document.querySelector('.preloader');
  if (!motion) {
    if (pl) pl.remove();
    root.classList.remove('has-preloader');
    var hero = document.querySelector('.hero');
    hero.querySelectorAll('[data-hero]').forEach(function (el, i) { el.style.setProperty('--d', i); });
    requestAnimationFrame(function () { requestAnimationFrame(function () { hero.classList.add('is-loaded'); }); });
    startTyping();
    return;
  }

  /* =======================================================
     MOTION LAYER (GSAP + ScrollTrigger + Lenis)
     ======================================================= */

  /* ---------- Text splitting helpers ---------- */
  function splitChars(el) {
    var text = el.textContent;
    el.textContent = '';
    var out = [];
    text.split('').forEach(function (c) {
      var s = document.createElement('span');
      s.className = 'char';
      s.textContent = c === ' ' ? ' ' : c;
      el.appendChild(s);
      out.push(s);
    });
    return out;
  }
  function splitWords(el) {
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    (function walk(node, gradient) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span');
            w.className = 'word';
            w.setAttribute('aria-hidden', 'true');
            var inner = document.createElement('span');
            inner.className = 'word__inner' + (gradient ? ' grad-text' : '');
            inner.textContent = part;
            w.appendChild(inner);
            frag.appendChild(w);
          });
          child.parentNode.replaceChild(frag, child);
        } else if (child.nodeType === 1) {
          var g = gradient || child.classList.contains('grad-text');
          child.classList.remove('grad-text');
          walk(child, g);
        }
      });
    })(el, false);
    return el.querySelectorAll('.word__inner');
  }

  /* ---------- Lenis smooth scrolling ---------- */
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);

    // In-page links glide instead of jumping, and move focus for keyboard users
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute('href');
      var target = id === '#top' ? document.getElementById('top') : document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(id === '#top' ? 0 : target, { offset: -84, duration: 1.4 });
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  }

  /* ---------- Custom cursor + magnetic elements ---------- */
  if (finePointer) {
    var cursor = document.querySelector('.cursor');
    var dot = document.querySelector('.cursor-dot');
    root.classList.add('has-cursor');
    var cx = gsap.quickTo(cursor, 'x', { duration: 0.45, ease: 'power3' });
    var cy = gsap.quickTo(cursor, 'y', { duration: 0.45, ease: 'power3' });
    var dx = gsap.quickTo(dot, 'x', { duration: 0.08 });
    var dy = gsap.quickTo(dot, 'y', { duration: 0.08 });
    gsap.set([cursor, dot], { x: -100, y: -100 });
    window.addEventListener('pointermove', function (e) {
      cx(e.clientX); cy(e.clientY); dx(e.clientX); dy(e.clientY);
    }, { passive: true });
    document.addEventListener('pointerover', function (e) {
      var t = e.target;
      cursor.classList.toggle('is-link', !!t.closest('a, button, .tag'));
      cursor.classList.toggle('is-media', !!t.closest('.project__media, .hero__visual') && !t.closest('a, button'));
    });
    document.addEventListener('pointerdown', function () { cursor.classList.add('is-down'); });
    document.addEventListener('pointerup', function () { cursor.classList.remove('is-down'); });
    document.documentElement.addEventListener('pointerleave', function () { cursor.classList.add('is-hidden'); dot.classList.add('is-hidden'); });
    document.documentElement.addEventListener('pointerenter', function () { cursor.classList.remove('is-hidden'); dot.classList.remove('is-hidden'); });

    document.querySelectorAll('.btn, .icon-btn, .social, .nav__logo, .store-link, .bento__arrow').forEach(function (el) {
      var mx = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
      var my = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        mx((e.clientX - (r.left + r.width / 2)) * 0.35);
        my((e.clientY - (r.top + r.height / 2)) * 0.35);
      });
      el.addEventListener('pointerleave', function () { mx(0); my(0); });
    });

    // Scramble nav labels on hover
    var glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ!<>-_/[]{}=+*^?#';
    document.querySelectorAll('.nav__link').forEach(function (a) {
      var original = a.textContent;
      a.setAttribute('aria-label', original);
      var timer = null;
      a.addEventListener('pointerenter', function () {
        var frame = 0;
        clearInterval(timer);
        timer = setInterval(function () {
          a.textContent = original.split('').map(function (c, i) {
            return i < frame / 2 ? original[i] : glyphs[Math.floor(Math.random() * glyphs.length)];
          }).join('');
          frame++;
          if (frame / 2 > original.length) { clearInterval(timer); a.textContent = original; }
        }, 28);
      });
    });
  }

  /* ---------- Hero intro timeline ---------- */
  var flutterChars = splitChars(document.querySelector('.hero__big[data-chars]'));
  var devWord = document.getElementById('hero-dev');
  var heroShots = gsap.utils.toArray('.hero-shot');

  function heroIntro() {
    var tl = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: startTyping });
    tl.fromTo('.hero__canvas', { autoAlpha: 0 }, { autoAlpha: 1, duration: 2 }, 0)
      .fromTo('.hero__pill', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1 }, 0)
      .fromTo('.hero__hello', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 1 }, 0.1)
      .set('.hero__big', { autoAlpha: 1, y: 0 }, 0.2)
      .fromTo(flutterChars,
        { yPercent: 120, rotate: 14, autoAlpha: 0 },
        { yPercent: 0, rotate: 0, autoAlpha: 1, duration: 1.4, stagger: 0.055, clearProps: 'transform' }, 0.2)
      .fromTo(devWord,
        { clipPath: 'inset(-20% 100% -20% 0)', x: -40 },
        { clipPath: 'inset(-20% -10% -20% 0)', x: 0, duration: 1.5, ease: 'expo.inOut' }, 0.45)
      .fromTo(['.hero__typed', '.hero__cta', '.hero__proof'],
        { autoAlpha: 0, y: 34 }, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.1 }, 0.8)
      .set('.hero__visual', { autoAlpha: 1 }, 0.3)
      .fromTo(heroShots,
        { y: 320, rotation: function (i) { return [-35, 35, 0][i]; }, autoAlpha: 0 },
        { y: 0, rotation: 0, autoAlpha: 1, duration: 1.8, stagger: 0.12, clearProps: 'transform' }, 0.35)
      .fromTo('.float-chip',
        { scale: 0, autoAlpha: 0 },
        { scale: 1, autoAlpha: 1, duration: 0.9, stagger: 0.09, ease: 'back.out(2.2)', clearProps: 'transform' }, 1.1)
      .fromTo('.hero__scroll', { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, 1.4);
    return tl;
  }
  gsap.set('.hero__canvas', { autoAlpha: 0 });

  /* ---------- Preloader ---------- */
  var preloaderDone = false;
  function finishPreloader() {
    if (preloaderDone) return;
    preloaderDone = true;
    if (pl && pl.parentNode) pl.remove();
    root.classList.remove('has-preloader');
    if (lenis) lenis.start();
  }
  if (pl && root.classList.contains('has-preloader')) {
    if (lenis) lenis.stop();
    var plWords = gsap.utils.toArray('[data-pl]', pl);
    var plChars = [];
    plWords.forEach(function (w) { plChars = plChars.concat(splitChars(w)); });
    var countEl = document.getElementById('pl-count');
    var barEl = document.getElementById('pl-bar');
    var counter = { v: 0 };
    gsap.timeline()
      .from(plChars, { yPercent: 120, autoAlpha: 0, rotate: 8, stagger: 0.04, duration: 1, ease: 'expo.out' }, 0)
      .to(counter, {
        v: 100, duration: 1.6, ease: 'power3.inOut',
        onUpdate: function () {
          countEl.textContent = Math.round(counter.v);
          barEl.style.transform = 'scaleX(' + (counter.v / 100) + ')';
        }
      }, 0)
      .to(plChars, { yPercent: -120, autoAlpha: 0, stagger: 0.025, duration: 0.6, ease: 'expo.in' }, 1.75)
      .to(pl, { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' }, 2.2)
      .add(heroIntro(), 2.55)
      .add(finishPreloader, 3.2);
    // Safety net: never leave the page locked, even if a frame is dropped
    setTimeout(finishPreloader, 4500);
  } else {
    if (pl) pl.remove();
    root.classList.remove('has-preloader');
    heroIntro();
  }

  /* ---------- Hero scroll-out ---------- */
  gsap.to('.hero__copy', {
    yPercent: -18, autoAlpha: 0.15, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
  });
  gsap.to('.hero__visual', {
    y: 160, rotate: 8, scale: 0.85, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
  });

  /* ---------- Split headings reveal ---------- */
  document.querySelectorAll('[data-split]').forEach(function (el) {
    var words = splitWords(el);
    gsap.from(words, {
      yPercent: 115, rotate: 6, duration: 1.2, ease: 'expo.out', stagger: 0.06,
      scrollTrigger: { trigger: el, start: 'top 88%' }
    });
  });

  /* ---------- Projects: entrance, fan-out, stacking ---------- */
  gsap.utils.toArray('.project').forEach(function (card) {
    var media = card.querySelector('.project__media');
    var body = card.querySelector('.project__body');
    var tl = gsap.timeline({ scrollTrigger: { trigger: card, start: 'top 82%' } });
    tl.from(card, { y: 120, autoAlpha: 0, duration: 1.2, ease: 'expo.out' })
      .from(media, { clipPath: 'inset(100% 0% 0% 0% round 20px)', duration: 1.3, ease: 'expo.inOut' }, 0.1)
      .from(body.children, { y: 40, autoAlpha: 0, duration: 1, stagger: 0.07, ease: 'expo.out' }, 0.35);
    var shots = card.querySelector('.shots');
    if (shots) {
      ScrollTrigger.create({ trigger: card, start: 'top 60%', once: true, onEnter: function () { shots.classList.add('is-fanned'); } });
    }
  });

  var mm = gsap.matchMedia();
  mm.add('(min-width: 920px) and (min-height: 760px)', function () {
    var list = document.querySelector('.projects');
    var cards = gsap.utils.toArray('.project');
    list.classList.add('is-stacked');
    var shades = cards.map(function (card) {
      var s = document.createElement('div');
      s.className = 'project__shade';
      card.appendChild(s);
      return s;
    });
    cards.forEach(function (card, i) {
      var next = cards[i + 1];
      if (!next) return;
      var st = { trigger: next, start: 'top bottom', end: 'top 96px', scrub: true };
      gsap.to(card, { scale: 0.9, rotateX: 4, transformOrigin: '50% 0%', transformPerspective: 1200, ease: 'none', scrollTrigger: st });
      gsap.to(shades[i], { opacity: 0.6, ease: 'none', scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 96px', scrub: true } });
    });
    return function () {
      list.classList.remove('is-stacked');
      shades.forEach(function (s) { s.remove(); });
    };
  });

  /* ---------- Mega text driven by scroll ---------- */
  var megaRows = gsap.utils.toArray('.mega__row');
  if (megaRows.length === 2) {
    gsap.fromTo(megaRows[0], { xPercent: 0 }, { xPercent: -30, ease: 'none', scrollTrigger: { trigger: '.mega', start: 'top bottom', end: 'bottom top', scrub: 1 } });
    gsap.fromTo(megaRows[1], { xPercent: -30 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: '.mega', start: 'top bottom', end: 'bottom top', scrub: 1 } });
  }

  /* ---------- Velocity marquee ---------- */
  var track = document.querySelector('.marquee__track');
  if (track) {
    track.style.animation = 'none';
    var mx = 0, boost = 0, dir = 1;
    var skewTo = gsap.quickTo(track, 'skewX', { duration: 0.5, ease: 'power3' });
    ScrollTrigger.create({
      trigger: '.marquee', start: 'top bottom', end: 'bottom top',
      onUpdate: function (self) {
        var v = self.getVelocity();
        dir = self.direction;
        boost = Math.min(Math.abs(v) / 250, 14);
        skewTo(gsap.utils.clamp(-14, 14, v / -160));
      }
    });
    gsap.ticker.add(function () {
      var half = track.scrollWidth / 2;
      mx -= (0.7 + boost) * dir;
      boost *= 0.93;
      if (mx <= -half) mx += half;
      if (mx > 0) mx -= half;
      gsap.set(track, { x: mx });
    });
    ScrollTrigger.addEventListener('scrollEnd', function () { skewTo(0); });
  }

  /* ---------- Timeline progress ---------- */
  var fill = document.getElementById('timeline-fill');
  if (fill) {
    gsap.fromTo(fill, { scaleY: 0 }, {
      scaleY: 1, ease: 'none',
      scrollTrigger: { trigger: '.timeline-wrap', start: 'top 70%', end: 'bottom 60%', scrub: true }
    });
    gsap.utils.toArray('.timeline__item').forEach(function (item) {
      ScrollTrigger.create({ trigger: item, start: 'top 68%', toggleClass: { targets: item, className: 'is-active' } });
    });
  }

  /* ---------- Contact card zoom ---------- */
  gsap.fromTo('.contact__card',
    { scale: 0.86, borderRadius: 80, autoAlpha: 0.4 },
    { scale: 1, borderRadius: 36, autoAlpha: 1, ease: 'none',
      scrollTrigger: { trigger: '.contact__card', start: 'top bottom', end: 'top 35%', scrub: true } });

  /* ---------- Footer wordmark ---------- */
  var markChars = [];
  document.querySelectorAll('.footer__mark [data-chars]').forEach(function (el) { markChars = markChars.concat(splitChars(el)); });
  if (markChars.length) {
    gsap.fromTo(markChars, { yPercent: 110, rotate: 10 }, {
      yPercent: 0, rotate: 0, stagger: 0.035, ease: 'none',
      scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: 1 }
    });
  }

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
