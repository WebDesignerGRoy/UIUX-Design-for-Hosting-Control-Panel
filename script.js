/* ============================================================
   COREFINITY — script.js
   Accessible, progressive-enhancement JavaScript
   ============================================================ */

'use strict';

/* ---------- UTILITY ---------- */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ---------- MOBILE NAV ---------- */
(function initMobileNav() {
  const hamburger = $('.hamburger');
  const mobileNav = $('#mobile-nav');
  if (!hamburger || !mobileNav) return;

  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', String(isOpen));
    mobileNav.hidden = !isOpen;
  });

  // Close nav when a link is tapped
  $$('a', mobileNav).forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      mobileNav.hidden = true;
    });
  });

  // Close on Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !mobileNav.hidden) {
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      mobileNav.hidden = true;
      hamburger.focus();
    }
  });
})();

/* ---------- TESTIMONIALS SLIDER ---------- */
(function initSlider() {
  const cards = $$('.testimonial-card');
  const dots  = $$('.dot');
  const prev  = $('.slider-btn.prev');
  const next  = $('.slider-btn.next');
  if (!cards.length) return;

  let current = 0;

  function goTo(index) {
    cards[current].classList.remove('active');
    dots[current].classList.remove('active');
    dots[current].setAttribute('aria-selected', 'false');

    current = (index + cards.length) % cards.length;

    cards[current].classList.add('active');
    dots[current].classList.add('active');
    dots[current].setAttribute('aria-selected', 'true');
  }

  prev?.addEventListener('click', () => goTo(current - 1));
  next?.addEventListener('click', () => goTo(current + 1));

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => goTo(i));
  });

  // Swipe support
  let touchStartX = 0;
  const track = $('#testimonials-track');
  if (track) {
    track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 50) goTo(dx < 0 ? current + 1 : current - 1);
    });
  }

  // Keyboard navigation on slider buttons
  [prev, next].forEach(btn => {
    btn?.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); btn.click(); }
    });
  });

  // Auto-advance
  let autoTimer = setInterval(() => goTo(current + 1), 6000);
  const sliderEl = $('.testimonials-slider');
  sliderEl?.addEventListener('mouseenter', () => clearInterval(autoTimer));
  sliderEl?.addEventListener('mouseleave', () => { autoTimer = setInterval(() => goTo(current + 1), 6000); });
})();

/* ---------- HEADER SCROLL SHADOW ---------- */
(function initHeaderScroll() {
  const header = $('.site-header');
  if (!header) return;
  const observer = new IntersectionObserver(
    ([entry]) => header.classList.toggle('scrolled', !entry.isIntersecting),
    { threshold: 0 }
  );
  const sentinel = document.createElement('div');
  sentinel.style.cssText = 'position:absolute;top:1px;height:1px;width:1px;pointer-events:none;';
  document.body.prepend(sentinel);
  observer.observe(sentinel);
})();

/* ---------- SCROLL FADE-IN ---------- */
(function initFadeIn() {
  // Add .fade-up to sections
  $$('section > .container, .feature-card, .benefit-item').forEach(el => {
    el.classList.add('fade-up');
  });

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  $$('.fade-up').forEach(el => io.observe(el));
})();

/* ---------- STAGGER CHILDREN ---------- */
(function initStagger() {
  ['.features-grid', '.benefits-grid', '.video-grid'].forEach(sel => {
    const grid = $(sel);
    if (!grid) return;
    $$(':scope > *', grid).forEach((child, i) => {
      child.style.transitionDelay = `${i * 80}ms`;
    });
  });
})();

/* ---------- CONTACT FORM ---------- */
(function initContactForm() {
  const form = $('.contact-form');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    let valid = true;

    // Simple inline validation
    $$('[required]', form).forEach(field => {
      const err = field.parentElement.querySelector('.field-error');
      err?.remove();

      const isEmpty = !field.value.trim();
      const isInvalidEmail = field.type === 'email' && field.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value);

      if (isEmpty || isInvalidEmail) {
        valid = false;
        field.setAttribute('aria-invalid', 'true');
        const msg = document.createElement('span');
        msg.className = 'field-error';
        msg.setAttribute('role', 'alert');
        msg.style.cssText = 'font-size:.78rem;color:#E53935;margin-top:.2rem;display:block;';
        msg.textContent = isInvalidEmail ? 'Please enter a valid email.' : 'This field is required.';
        field.parentElement.appendChild(msg);
      } else {
        field.removeAttribute('aria-invalid');
      }
    });

    if (valid) {
      const btn = form.querySelector('button[type="submit"]');
      btn.textContent = '✓ Message sent!';
      btn.disabled = true;
      btn.style.background = '#16A34A';
      setTimeout(() => {
        btn.textContent = 'Send Message →';
        btn.disabled = false;
        btn.style.background = '';
        form.reset();
      }, 3500);
    }
  });

  // Live clear errors on input
  $$('[required]', form).forEach(field => {
    field.addEventListener('input', () => {
      field.removeAttribute('aria-invalid');
      field.parentElement.querySelector('.field-error')?.remove();
    });
  });
})();

/* ---------- FOOTER YEAR ---------- */
(function setYear() {
  const el = $('#footer-year');
  if (el) el.textContent = new Date().getFullYear();
})();

/* ---------- VIDEO THUMB KEYBOARD ---------- */
(function initVideoThumbs() {
  $$('.video-thumb').forEach(thumb => {
    thumb.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        thumb.click();
      }
    });
    thumb.addEventListener('click', function () {
      const pressed = this.getAttribute('aria-pressed') === 'true';
      this.setAttribute('aria-pressed', String(!pressed));
      // In production, insert an iframe or video element here
    });
  });
})();

/* ---------- SMOOTH ANCHOR SCROLL ---------- */
(function initSmoothScroll() {
  $$('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = $(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const headerH = $('.site-header')?.offsetHeight ?? 0;
      const top = target.getBoundingClientRect().top + scrollY - headerH - 16;
      window.scrollTo({ top, behavior: 'smooth' });
      // Move focus into the section for accessibility
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  });
})();
