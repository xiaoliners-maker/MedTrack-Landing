/**
 * MedTrack — main.js
 *
 * SOLID PRINCIPLES APPLIED
 * ────────────────────────────────────────────────────────
 * S — Single Responsibility : Each IIFE owns exactly one behaviour.
 *                              No module handles more than one concern.
 * O — Open / Closed         : New interactions are added as new IIFEs.
 *                              Existing modules are never modified to
 *                              accommodate new features.
 * L — Liskov Substitution   : All observer callbacks share the same
 *                              (entries, observer) signature and are
 *                              interchangeable.
 * I — Interface Segregation : Each module only references the DOM
 *                              elements it strictly needs. No module
 *                              receives a "god object".
 * D — Dependency Inversion  : Modules depend on CSS custom-property
 *                              tokens (--clr-*) rather than hard-coded
 *                              colour strings, keeping JS decoupled from
 *                              visual implementation details.
 */

'use strict';

/* ─── 1. Navbar scroll state ──────────────────────────────
   S: Solely responsible for toggling .scrolled on the nav.
─────────────────────────────────────────────────────────── */
(function initNavScroll() {
  const nav = document.getElementById('navbar');
  if (!nav) return;

  const toggle = () => nav.classList.toggle('scrolled', window.scrollY > 40);
  window.addEventListener('scroll', toggle, { passive: true });
  toggle(); // correct initial state
}());

/* ─── 2. Mobile menu open / close ────────────────────────
   S: Solely responsible for mobile navigation overlay.
─────────────────────────────────────────────────────────── */
(function initMobileMenu() {
  const hamburger = document.getElementById('hamburger-btn');
  const menu      = document.getElementById('mobile-menu');
  const closeBtn  = document.getElementById('menu-close');

  if (!hamburger || !menu || !closeBtn) return;

  hamburger.addEventListener('click', () => menu.classList.add('open'));
  closeBtn.addEventListener('click',  () => menu.classList.remove('open'));

  // Close on any link click inside the menu
  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => menu.classList.remove('open'));
  });
}());

/* ─── 3. Smooth scroll ───────────────────────────────────
   S: Solely responsible for in-page anchor navigation.
─────────────────────────────────────────────────────────── */
(function initSmoothScroll() {
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}());

/* ─── 4. Scroll-reveal animations ────────────────────────
   S: Solely responsible for triggering CSS reveal transitions.
   L: Single observer callback handles all three reveal variants
      interchangeably (.reveal / .reveal-left / .reveal-right).
─────────────────────────────────────────────────────────── */
(function initReveal() {
  const SELECTOR = '.reveal, .reveal-left, .reveal-right';
  const elements = document.querySelectorAll(SELECTOR);
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.08 });

  elements.forEach(el => observer.observe(el));
}());

/* ─── 5. Skill-bar fill animation ────────────────────────
   S: Solely responsible for triggering .skill-fill transitions.
─────────────────────────────────────────────────────────── */
(function initSkillBars() {
  const fills = document.querySelectorAll('.skill-fill');
  if (!fills.length) return;

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.3 });

  fills.forEach(fill => observer.observe(fill));
}());

/* ─── 6. Animated counters ───────────────────────────────
   S: Solely responsible for counting-up number animations.
   D: Reads target, suffix, decimals from data-attributes —
      no hardcoded values in the module.
─────────────────────────────────────────────────────────── */
(function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  /** Eased count-up animation for a single element */
  function animateCounter(el) {
    const target   = parseFloat(el.dataset.count);
    const suffix   = el.dataset.suffix   ?? '';
    const prefix   = el.dataset.prefix   ?? '';
    const decimals = parseInt(el.dataset.decimals ?? '0', 10);
    const duration = 2000; // ms
    const startTs  = performance.now();

    function tick(now) {
      const progress = Math.min((now - startTs) / duration, 1);
      const eased    = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const value    = eased * target;
      el.textContent = prefix + (decimals ? value.toFixed(decimals) : Math.floor(value)) + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      animateCounter(entry.target);
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.4 });

  counters.forEach(el => observer.observe(el));
}());

/* ─── 7. FAQ accordion ───────────────────────────────────
   S: Solely responsible for expand / collapse FAQ items.
─────────────────────────────────────────────────────────── */
(function initFAQ() {
  document.querySelectorAll('.faq-q').forEach(btn => {
    btn.addEventListener('click', () => {
      const item   = btn.closest('.faq-item');
      const isOpen = item.classList.contains('open');

      // Close all items first
      document.querySelectorAll('.faq-item.open')
              .forEach(i => i.classList.remove('open'));

      // Re-open the clicked item if it was closed
      if (!isOpen) item.classList.add('open');
    });
  });
}());

/* ─── 8. Role-tab selector (waitlist form) ───────────────
   S: Solely responsible for the role-selection pill tabs.
─────────────────────────────────────────────────────────── */
function selectRole(btn) {
  document.querySelectorAll('.role-tab')
          .forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
}

/* ─── 9. Waitlist form submission ────────────────────────
   S: Solely responsible for form validation and success state.
   D: Depends on CSS token --clr-navy via inline var() — no hex codes.
─────────────────────────────────────────────────────────── */
function submitWaitlist() {
  const emailInput  = document.getElementById('email-input');
  const submitBtn   = document.getElementById('submit-btn');
  const submitLabel = document.getElementById('submit-label');
  const submitArrow = document.getElementById('submit-arrow');
  const spinner     = document.getElementById('submit-spinner');
  const formState   = document.getElementById('form-state');
  const successState = document.getElementById('success-state');
  const successEmail = document.getElementById('success-email');

  if (!emailInput) return;

  const email = emailInput.value.trim();

  // Basic validation
  if (!email || !email.includes('@') || !email.includes('.')) {
    emailInput.style.borderColor = 'var(--clr-navy)';
    emailInput.style.boxShadow   = '0 0 0 3px rgba(52,93,167,.14)';
    emailInput.focus();
    setTimeout(() => {
      emailInput.style.borderColor = '';
      emailInput.style.boxShadow   = '';
    }, 2200);
    return;
  }

  // Show loading state
  if (submitLabel) submitLabel.style.display = 'none';
  if (submitArrow) submitArrow.style.display = 'none';
  if (spinner)     spinner.style.display     = 'block';
  if (submitBtn)   submitBtn.disabled        = true;

  // Simulate async submission (replace with real API call)
  setTimeout(() => {
    if (successEmail) successEmail.textContent = email;
    if (formState)    formState.style.display   = 'none';
    if (successState) {
      successState.style.display = 'block';
      // Re-render Lucide icons inside success state
      if (window.lucide) window.lucide.createIcons();
    }
  }, 1400);
}

/* ─── 10. Enter-key submission shortcut ─────────────────
   S: Solely responsible for keyboard UX on the email field.
─────────────────────────────────────────────────────────── */
(function initEmailEnterKey() {
  document.addEventListener('DOMContentLoaded', () => {
    const emailInput = document.getElementById('email-input');
    if (!emailInput) return;
    emailInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') submitWaitlist();
    });
  });
}());
