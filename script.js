/* ═══════════════════════════════════════════
   ADITI S. — PORTFOLIO SCRIPTS
   ═══════════════════════════════════════════ */

'use strict';

// ── 1. NAVBAR — scroll behaviour + mobile toggle ──

(function initNavbar() {
  const navbar   = document.getElementById('navbar');
  const toggle   = document.getElementById('navToggle');
  const links    = document.getElementById('navLinks');
  const navLinks = document.querySelectorAll('.nav-link:not(.btn-nav)');

  // Scroll: add .scrolled class
  const handleScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // Mobile toggle
  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });

  // Close menu when any nav link is clicked
  links.addEventListener('click', (e) => {
    if (e.target.classList.contains('nav-link')) {
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded', false);
    }
  });

  // Active link highlight on scroll
  const sections = document.querySelectorAll('section[id]');

  const updateActive = () => {
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 120) current = sec.id;
    });
    navLinks.forEach(link => {
      link.classList.toggle(
        'active',
        link.getAttribute('href') === `#${current}`
      );
    });
  };

  window.addEventListener('scroll', updateActive, { passive: true });
  updateActive();
})();


// ── 2. SCROLL ANIMATIONS — IntersectionObserver ──

(function initScrollAnimations() {
  const targets = document.querySelectorAll('[data-animate]');

  if (!('IntersectionObserver' in window)) {
    // Fallback: show everything immediately
    targets.forEach(el => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -48px 0px' }
  );

  targets.forEach(el => observer.observe(el));
})();


// ── 3. SKILL BARS — animate width when visible ──

(function initSkillBars() {
  const bars = document.querySelectorAll('.level-fill');

  if (!bars.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const bar   = entry.target;
          const level = bar.dataset.level || 60;
          bar.style.width = `${level}%`;
          observer.unobserve(bar);
        }
      });
    },
    { threshold: 0.3 }
  );

  bars.forEach(bar => {
    bar.style.width = '0';
    observer.observe(bar);
  });
})();


// ── 4. CONTACT FORM — validation + submission ──

(function initContactForm() {
  const form       = document.getElementById('contactForm');
  if (!form) return;

  const nameInput  = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const msgInput   = document.getElementById('message');
  const nameErr    = document.getElementById('nameError');
  const emailErr   = document.getElementById('emailError');
  const msgErr     = document.getElementById('messageError');
  const success    = document.getElementById('formSuccess');
  const submitBtn  = form.querySelector('button[type="submit"]');

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setError(input, errorEl, msg) {
    errorEl.textContent = msg;
    input.classList.toggle('error', !!msg);
  }

  function validateName()  {
    const v = nameInput.value.trim();
    if (!v)        { setError(nameInput, nameErr, 'Name is required.'); return false; }
    if (v.length < 2) { setError(nameInput, nameErr, 'Name must be at least 2 characters.'); return false; }
    setError(nameInput, nameErr, '');
    return true;
  }

  function validateEmail() {
    const v = emailInput.value.trim();
    if (!v)              { setError(emailInput, emailErr, 'Email is required.'); return false; }
    if (!EMAIL_RE.test(v)) { setError(emailInput, emailErr, 'Please enter a valid email address.'); return false; }
    setError(emailInput, emailErr, '');
    return true;
  }

  function validateMessage() {
    const v = msgInput.value.trim();
    if (!v)        { setError(msgInput, msgErr, 'Message is required.'); return false; }
    if (v.length < 10) { setError(msgInput, msgErr, 'Message must be at least 10 characters.'); return false; }
    setError(msgInput, msgErr, '');
    return true;
  }

  // Live validation on blur
  nameInput.addEventListener('blur',  validateName);
  emailInput.addEventListener('blur', validateEmail);
  msgInput.addEventListener('blur',   validateMessage);

  // Clear error on input
  [nameInput, emailInput, msgInput].forEach(input => {
    input.addEventListener('input', () => {
      input.classList.remove('error');
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const ok = validateName() & validateEmail() & validateMessage();
    if (!ok) return;

    // Simulate sending (replace with real submission logic as needed)
    submitBtn.disabled = true;
    submitBtn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
           style="animation: spin 1s linear infinite">
        <circle cx="12" cy="12" r="10" stroke-opacity="0.25"/>
        <path d="M12 2a10 10 0 0 1 10 10" stroke-opacity="1"/>
      </svg>
      Sending…
    `;

    setTimeout(() => {
      form.reset();
      success.hidden = false;
      submitBtn.disabled = false;
      submitBtn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
        </svg>
        Send Message
      `;
      setTimeout(() => { success.hidden = true; }, 5000);
    }, 1200);
  });
})();


// ── 5. SPIN KEYFRAME (injected for submit button loading state) ──

(function injectSpinKeyframe() {
  const style = document.createElement('style');
  style.textContent = `@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`;
  document.head.appendChild(style);
})();


// ── 6. SMOOTH SCROLL — for older browsers that don't support CSS scroll-behavior ──

(function polyfillSmoothScroll() {
  if (CSS.supports('scroll-behavior', 'smooth')) return; // Native support, skip

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
})();


// ── 7. STAGGER ANIMATION for project cards ──

(function staggerProjectCards() {
  const cards = document.querySelectorAll('.project-card, .skill-card, .interest-card');
  cards.forEach((card, i) => {
    card.style.transitionDelay = `${i * 80}ms`;
  });
})();
