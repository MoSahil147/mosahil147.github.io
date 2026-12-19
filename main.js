/* =========================================================
   Sahil Mohapatra — portfolio interactions
   Lenis smooth scroll + GSAP ScrollTrigger + custom cursor
   ========================================================= */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Hero video: always playing ---------- */
  const video = document.getElementById('mainVideo');
  function ensureVideoPlays() {
    if (!video) return;
    video.muted = true;
    const p = video.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  }
  window.addEventListener('DOMContentLoaded', ensureVideoPlays);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') ensureVideoPlays();
  });

  /* Pause the hero video when it is scrolled out of view to keep scrolling smooth */
  if (video && 'IntersectionObserver' in window) {
    const hero = document.querySelector('.hero');
    const heroObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            ensureVideoPlays();
          } else if (!video.paused) {
            video.pause();
          }
        });
      },
      { threshold: 0.02 }
    );
    if (hero) heroObserver.observe(hero);
  }

  /* ---------- Navigation: mobile toggle + scrolled state ---------- */
  const nav = document.getElementById('nav');
  const navToggle = document.getElementById('navToggle');

  function closeMenu() {
    if (!nav || !navToggle) return;
    nav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
  }

  if (nav && navToggle) {
    navToggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
  }

  /* ---------- Scroll progress + nav state ---------- */
  const progress = document.querySelector('.scroll-progress');
  const navLinks = Array.from(document.querySelectorAll('.nav-container a'));
  const sectionEls = Array.from(document.querySelectorAll('main section[id]'));
  let sectionTops = [];

  function measureSections() {
    const y = window.scrollY || window.pageYOffset || 0;
    sectionTops = sectionEls.map((sec) => ({
      id: sec.id,
      top: sec.getBoundingClientRect().top + y
    }));
  }
  measureSections();

  function updateActiveNav(y) {
    const probe = y + window.innerHeight * 0.45;
    let currentId = null;
    for (let i = 0; i < sectionTops.length; i++) {
      if (sectionTops[i].top <= probe) currentId = sectionTops[i].id;
    }
    navLinks.forEach((a) => {
      const isCurrent = Boolean(currentId) && a.getAttribute('href') === `#${currentId}`;
      a.classList.toggle('is-active', isCurrent);
      if (isCurrent) {
        a.setAttribute('aria-current', 'true');
      } else {
        a.removeAttribute('aria-current');
      }
    });
  }

  function onScroll() {
    const y = window.scrollY || window.pageYOffset || 0;
    if (nav) nav.classList.toggle('is-scrolled', y > 40);
    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(y / max, 1) : 0;
      progress.style.transform = `scaleX(${ratio})`;
    }
    updateActiveNav(y);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => {
    measureSections();
    onScroll();
  });
  onScroll();

  /* ---------- Motion libraries ---------- */
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  const Lenis = window.Lenis;
  const hasGsap = Boolean(gsap && ScrollTrigger);
  const hasLenis = Boolean(Lenis);

  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  let lenis = null;
  if (hasLenis && !reduceMotion) {
    lenis = new Lenis({ autoRaf: false });
    if (hasGsap) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
  }

  /* ---------- Anchor navigation ---------- */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || href.length < 2) return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      closeMenu();
      const offset = target.id === 'top' ? 0 : -72;
      if (lenis) {
        lenis.scrollTo(target, {
          offset,
          duration: 1.4,
          easing: (t) => 1 - Math.pow(1 - t, 4)
        });
      } else {
        const top = target.getBoundingClientRect().top + window.pageYOffset + offset;
        window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
      if (link.classList.contains('skip-link')) {
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    });
  });

  /* ---------- Hero intro + scroll-driven motion ---------- */
  if (hasGsap && !reduceMotion) {
    const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
    intro
      .from('.nav-logo, .nav-container a', { autoAlpha: 0, duration: 0.5, stagger: 0.02 }, 0)
      .from('.hero-video', { scale: 1.14, duration: 1.9, ease: 'power2.out' }, 0)
      .from('.hero-title .line > span', { yPercent: 115, duration: 0.9, stagger: 0.08 }, 0.1)
      .from('.hero-tagline, .hero-actions', { y: 22, autoAlpha: 0, duration: 0.7, stagger: 0.07 }, 0.3);

    gsap.utils.toArray('.section-title').forEach((title) => {
      gsap.from(title, {
        y: 28,
        autoAlpha: 0.25,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: title, start: 'top 86%', once: true }
      });
    });

    const batchReveal = (selector, vars = {}) => {
      ScrollTrigger.batch(selector, {
        start: 'top 92%',
        once: true,
        onEnter: (batch) =>
          gsap.from(batch, {
            y: 26,
            autoAlpha: 0.25,
            duration: 0.7,
            ease: 'power3.out',
            stagger: 0.06,
            overwrite: true,
            ...vars
          })
      });
    };

    ScrollTrigger.batch('.project-card', {
      start: 'top 95%',
      once: true,
      interval: 0.1,
      batchMax: 12,
      onEnter: (batch) =>
        gsap.fromTo(
          batch,
          { y: 16, autoAlpha: 0.25 },
          { y: 0, autoAlpha: 1, duration: 0.65, ease: 'power3.out', stagger: 0, overwrite: true }
        )
    });
    batchReveal('.experience-item', { stagger: 0.06 });
    batchReveal('.education-item');
    batchReveal('.skill-group', { y: 28, stagger: 0.05 });
    batchReveal('.cert-item', { y: 20, stagger: 0.04 });
    batchReveal('.hobby-item', { y: 28, stagger: 0.05 });

    gsap.from('.about-portrait', {
      clipPath: 'inset(0 0 100% 0)',
      duration: 1.1,
      ease: 'power3.inOut',
      scrollTrigger: { trigger: '.about-grid', start: 'top 80%', once: true }
    });
    gsap.from('.about-content > *', {
      y: 18,
      autoAlpha: 0.25,
      duration: 0.7,
      stagger: 0.08,
      ease: 'power3.out',
      scrollTrigger: { trigger: '.about-grid', start: 'top 82%', once: true }
    });
    gsap.from('.contact-lead, .contact-email, .contact-icons', {
      y: 18,
      autoAlpha: 0.25,
      duration: 0.7,
      stagger: 0.08,
      ease: 'power3.out',
      scrollTrigger: { trigger: '.contact', start: 'top 80%', once: true }
    });

    const refreshLayout = () => {
      measureSections();
      ScrollTrigger.refresh();
    };
    window.addEventListener('load', refreshLayout);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(refreshLayout);
    }
  }

  /* ---------- Custom cursor (desktop, fine pointer) ---------- */
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const cursor = document.getElementById('cursor');
  const ring = document.getElementById('cursorRing');

  if (finePointer && cursor && ring && !reduceMotion) {
    document.body.classList.add('has-cursor');

    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let rx = tx;
    let ry = ty;
    let rafId = null;

    const loop = () => {
      rx += (tx - rx) * 0.18;
      ry += (ty - ry) * 0.18;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
      if (Math.abs(tx - rx) > 0.1 || Math.abs(ty - ry) > 0.1) {
        rafId = requestAnimationFrame(loop);
      } else {
        rafId = null;
      }
    };

    document.addEventListener(
      'mousemove',
      (e) => {
        tx = e.clientX;
        ty = e.clientY;
        cursor.style.transform = `translate3d(${tx}px, ${ty}px, 0) translate(-50%, -50%)`;
        if (rafId === null) rafId = requestAnimationFrame(loop);
      },
      { passive: true }
    );

    document.querySelectorAll('a, button, .project-card').forEach((el) => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });
  } else {
    if (cursor) cursor.remove();
    if (ring) ring.remove();
  }
})();
