/* ============================================
   Possilab — main.js
   ============================================ */

(() => {
  'use strict';

  // ---------- Mobile burger toggle ----------
  const burger = document.querySelector('.topbar__burger');
  const nav    = document.querySelector('.topbar__nav');

  if (burger && nav) {
    burger.addEventListener('click', () => {
      const isOpen = burger.getAttribute('aria-expanded') === 'true';
      burger.setAttribute('aria-expanded', String(!isOpen));
      nav.classList.toggle('is-open');
    });

    // Close menu when a nav link is clicked
    nav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        burger.setAttribute('aria-expanded', 'false');
        nav.classList.remove('is-open');
      });
    });
  }

  // ---------- Custom cursor ----------
  const dot  = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');

  if (dot && ring && window.matchMedia('(hover: hover)').matches) {
    let mouseX = 0, mouseY = 0;
    let ringX  = 0, ringY  = 0;

    document.addEventListener('mousemove', e => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      // Dot follows instantly
      dot.style.left = mouseX + 'px';
      dot.style.top  = mouseY + 'px';
    });

    // Ring lags behind with lerp
    (function animateRing() {
      ringX += (mouseX - ringX) * 0.12;
      ringY += (mouseY - ringY) * 0.12;
      ring.style.left = ringX + 'px';
      ring.style.top  = ringY + 'px';
      requestAnimationFrame(animateRing);
    })();

    // Hover state on interactive elements
    const hoverTargets = 'a, button, .work-card, .service-card, .btn';
    document.querySelectorAll(hoverTargets).forEach(el => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });

    // Dark cursor over orange/light zones
    // .cta__highlight is inside .cta — no separate handler needed, .cta covers it
    const darkZones = document.querySelectorAll('.cta, .btn--primary, .hero__title-highlight');
    darkZones.forEach(el => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor--dark'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor--dark'));
    });

    // Light exception inside .cta: the black button should show orange cursor
    const ctaBtn = document.querySelector('.btn--cta-main');
    if (ctaBtn) {
      ctaBtn.addEventListener('mouseenter', () => document.body.classList.remove('cursor--dark'));
      ctaBtn.addEventListener('mouseleave', () => document.body.classList.add('cursor--dark'));
    }

    // Hide when leaving window
    document.addEventListener('mouseleave', () => {
      dot.style.opacity  = '0';
      ring.style.opacity = '0';
    });
    document.addEventListener('mouseenter', () => {
      dot.style.opacity  = '1';
      ring.style.opacity = '1';
    });
  }

  // ---------- Hero visual parallax ----------
  const heroVisualEl = document.querySelector('.hero__visual');
  if (heroVisualEl && window.matchMedia('(hover: hover)').matches) {
    const heroEl     = document.querySelector('.hero');
    const heroBottom = () => heroEl ? heroEl.getBoundingClientRect().bottom + window.scrollY : 0;

    const onParallax = () => {
      const scrollY = window.scrollY;
      if (scrollY < heroBottom()) {
        heroVisualEl.style.transform = `translateY(${scrollY * 0.18}px)`;
      }
    };
    window.addEventListener('scroll', onParallax, { passive: true });
  }

  // ---------- Navbar scroll effect ----------
  const topbar = document.querySelector('.topbar');
  if (topbar) {
    const onScroll = () => {
      if (window.scrollY > 40) {
        topbar.classList.add('is-scrolled');
      } else {
        topbar.classList.remove('is-scrolled');
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // ---------- Contact form (Web3Forms) ----------
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', async e => {
      e.preventDefault();
      const btn    = contactForm.querySelector('[type="submit"]');
      const result = contactForm.querySelector('.contact__result');

      btn.disabled = true;
      btn.innerHTML = 'Sending… <span class="arrow">↗</span>';

      try {
        const res  = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          body: new FormData(contactForm),
        });
        const json = await res.json();

        if (json.success) {
          result.textContent = "Message sent! We'll be in touch within 24 hours.";
          result.className = 'contact__result contact__result--success';
          contactForm.reset();
          const counter = contactForm.querySelector('.field__counter');
          if (counter) counter.textContent = '0 / 500';
        } else {
          throw new Error(json.message);
        }
      } catch {
        result.textContent = 'Something went wrong. Please email us at hello@possilab.com';
        result.className = 'contact__result contact__result--error';
      } finally {
        btn.disabled = false;
        btn.innerHTML = 'Send message <span class="arrow">↗</span>';
      }
    });
  }

  // ---------- GSAP animations ----------
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);

  // --- Hero blobs ---
  const blob1 = document.querySelector('.hero__blob--1');
  const blob2 = document.querySelector('.hero__blob--2');

  if (blob1) {
    gsap.to(blob1, {
      x: -260,
      y: 180,
      duration: 12,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
    });
  }
  if (blob2) {
    gsap.to(blob2, {
      x: -180,
      y: -180,
      duration: 16,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
      delay: 3,
    });
  }

  // --- Hero title lines staggered reveal (includes highlight line) ---
  const heroLines = document.querySelectorAll('.hero__title-line, .hero__title-highlight');
  if (heroLines.length) {
    gsap.from(heroLines, {
      y: 60,
      opacity: 0,
      duration: 0.9,
      ease: 'power3.out',
      stagger: 0.12,
      delay: 0.1,
    });
  }

  // Orange highlight bg: wipe left → right on first scroll, text white → black mid-wipe
  const heroHighlightBg   = document.querySelector('.hero__highlight-bg');
  const heroHighlightText = document.querySelector('.hero__title-highlight-inner');
  if (heroHighlightBg && heroHighlightText) {
    const tl = gsap.timeline({ paused: true });
    tl.to(heroHighlightBg, {
      scaleX: 1,
      duration: 0.55,
      ease: 'power2.inOut',
    }).to(heroHighlightText, {
      color: '#000000',
      duration: 0.25,
      ease: 'none',
    }, 0.25);

    // Hero text finishes at ~1.55s (title stagger + desc/actions fade) + 3s buffer
    gsap.delayedCall(1, () => tl.play());
  }

  // Hero description + actions fade in after title
  const heroDesc    = document.querySelector('.hero__description');
  const heroActions = document.querySelector('.hero__actions');
  const heroVisual  = document.querySelector('.hero__visual');

  if (heroDesc || heroActions || heroVisual) {
    gsap.from([heroDesc, heroActions, heroVisual].filter(Boolean), {
      y: 30,
      opacity: 0,
      duration: 0.8,
      ease: 'power2.out',
      stagger: 0.15,
      delay: 0.6,
      clearProps: 'transform',
    });
  }

  // --- Generic scroll-triggered fade helper ---
  function scrollFade(selector, options = {}) {
    const els = document.querySelectorAll(selector);
    if (!els.length) return;

    const defaults = {
      y: 40,
      opacity: 0,
      duration: 0.75,
      ease: 'power2.out',
      stagger: options.stagger || 0,
    };

    gsap.from(els, {
      ...defaults,
      ...options,
      scrollTrigger: {
        trigger: els[0].closest('section') || els[0],
        start: 'top 80%',
        toggleActions: 'play none none none',
        ...(options.scrollTrigger || {}),
      },
    });
  }

  // --- Value-prop ---
  scrollFade('.value-prop__text', { delay: 0 });
  gsap.from('.feature', {
    y: 40,
    opacity: 0,
    duration: 0.65,
    ease: 'power2.out',
    stagger: 0.12,
    scrollTrigger: {
      trigger: '.value-prop__card',
      start: 'top 80%',
      toggleActions: 'play none none none',
    },
  });

  // --- Services title + cards ---
  scrollFade('.services__title');
  gsap.from('.service-card', {
    y: 50,
    opacity: 0,
    duration: 0.7,
    ease: 'power2.out',
    stagger: 0.1,
    scrollTrigger: {
      trigger: '.services__grid',
      start: 'top 80%',
      toggleActions: 'play none none none',
    },
  });

  // --- Selected work (index.html only) ---
  if (document.querySelector('.selected-work')) {
    scrollFade('.selected-work__header');
    gsap.from('.selected-work__grid .work-card', {
      y: 50,
      opacity: 0,
      duration: 0.75,
      ease: 'power2.out',
      stagger: 0,
      clearProps: 'transform',
      scrollTrigger: {
        trigger: '.selected-work__grid',
        start: 'top 80%',
        toggleActions: 'play none none none',
      },
    });
  }

  // --- Process ---
  scrollFade('.process__title');
  gsap.from('.process__step', {
    y: 40,
    opacity: 0,
    duration: 0.7,
    ease: 'power2.out',
    stagger: 0.15,
    scrollTrigger: {
      trigger: '.process__steps',
      start: 'top 80%',
      toggleActions: 'play none none none',
    },
  });

  // --- CTA ---
  gsap.from('.cta__title', {
    y: 30,
    opacity: 0,
    duration: 0.7,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '.cta',
      start: 'top 80%',
      toggleActions: 'play none none none',
    },
  });

  // "REAL." orange bg: wipe left → right, no color change (text already black)
  const ctaHighlightBg = document.querySelector('.cta__highlight-bg');
  if (ctaHighlightBg) {
    gsap.to(ctaHighlightBg, {
      scaleX: 1,
      duration: 0.55,
      ease: 'power2.inOut',
      delay: 0.4,
      scrollTrigger: {
        trigger: '.cta',
        start: 'top 80%',
        toggleActions: 'play none none none',
      },
    });
  }

  gsap.from('.btn--cta-main', {
    y: 30,
    opacity: 0,
    duration: 0.7,
    ease: 'power2.out',
    delay: 0.15,
    clearProps: 'transform',
    scrollTrigger: {
      trigger: '.cta',
      start: 'top 80%',
      toggleActions: 'play none none none',
    },
  });

  // ---------- Internal pages: generic reveals ----------

  // Page hero reveal (about, projects, contact, privacy, terms, studio)
  const pageHeroEls = document.querySelectorAll(
    '.page-hero__eyebrow, .page-hero__title, .page-hero__lead'
  );
  if (pageHeroEls.length) {
    gsap.from(pageHeroEls, {
      y: 50,
      opacity: 0,
      duration: 0.9,
      ease: 'power3.out',
      stagger: 0.12,
      delay: 0.1,
    });
  }

  // About: stats counters — parse "+N" or "+N%" pattern and animate the number
  document.querySelectorAll('.stats__value').forEach(stat => {
    const plusEl = stat.querySelector('.plus');
    const unitEl = stat.querySelector('.unit');
    // Extract numeric value from text (ignoring + and %)
    const raw = stat.textContent.replace(/[^\d]/g, '');
    const target = parseInt(raw, 10);
    if (!target) return;

    const plusHTML = plusEl ? plusEl.outerHTML : '';
    const unitHTML = unitEl ? unitEl.outerHTML : '';
    const obj = { v: 0 };

    // Seed at 0 before trigger fires
    stat.innerHTML = plusHTML + '0' + unitHTML;

    gsap.to(obj, {
      v: target,
      duration: 1.6,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: stat,
        start: 'top 85%',
        toggleActions: 'play none none none',
      },
      onUpdate: () => {
        stat.innerHTML = plusHTML + Math.round(obj.v) + unitHTML;
      },
    });
  });

  // About: team cards
  gsap.from('.team-card', {
    y: 50,
    opacity: 0,
    duration: 0.7,
    ease: 'power2.out',
    stagger: 0.1,
    scrollTrigger: {
      trigger: '.team-grid',
      start: 'top 80%',
      toggleActions: 'play none none none',
    },
  });

  // About: stats items
  gsap.from('.stats__item', {
    y: 40,
    opacity: 0,
    duration: 0.7,
    ease: 'power2.out',
    stagger: 0.12,
    scrollTrigger: {
      trigger: '.stats__grid',
      start: 'top 85%',
      toggleActions: 'play none none none',
    },
  });

  // About intro
  scrollFade('.about-intro__grid > *', { stagger: 0.1 });

  // Projects index: filter chips
  const filterChips = document.querySelectorAll('.filter-chip');
  if (filterChips.length) {
    filterChips.forEach(chip => {
      chip.addEventListener('click', () => {
        filterChips.forEach(c => c.classList.remove('is-active'));
        chip.classList.add('is-active');
        const filter = chip.textContent.trim().toLowerCase();
        document.querySelectorAll('.portfolio__grid .work-card').forEach(card => {
          if (filter === 'all') {
            card.style.display = '';
            return;
          }
          const tags = Array.from(card.querySelectorAll('.work-tag'))
            .map(t => t.textContent.trim().toLowerCase());
          // match partial: "motion & video" matches "motion" tag, etc.
          const match = tags.some(t => filter.includes(t) || t.includes(filter));
          card.style.display = match ? '' : 'none';
        });
      });
    });
  }

  // Projects index: cards — all enter simultaneously so no card looks like it's running ahead
  gsap.from('.portfolio__grid .work-card', {
    y: 60,
    opacity: 0,
    duration: 0.8,
    ease: 'power2.out',
    stagger: 0,
    clearProps: 'transform',
    scrollTrigger: {
      trigger: '.portfolio__grid',
      start: 'top 85%',
      toggleActions: 'play none none none',
    },
  });

  // Contact form reveal
  scrollFade('.contact__form-wrap', { y: 40 });
  scrollFade('.contact__info', { y: 40 });

})();
