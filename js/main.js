/* ==========================================================================
   Epic Adcraft — Global UI Interactions
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  initCleanNavigation();
  initHeaderScroll();
  initMobileDrawer();
  initHeroSpotlight();
  initScrollReveal();
  initStatsCountUp();
  initNewsletterForm();
});

function initCleanNavigation() {
  const isHttp = window.location.protocol.startsWith('http');
  const path = window.location.pathname;
  const isHomePage = path === '/' || path.endsWith('/index.html') || path.endsWith('/');

  // Strip trailing /index.html or #hash from visible URL on HTTP(S)
  if (isHttp && (path.endsWith('/index.html') || window.location.hash)) {
    const cleanPath = path.endsWith('/index.html') ? path.slice(0, -'index.html'.length) : path;
    const pendingHash = window.location.hash ? window.location.hash.slice(1) : '';
    window.history.replaceState(null, '', cleanPath + window.location.search);
    if (pendingHash) {
      const target = document.getElementById(pendingHash);
      if (target) {
        setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 60);
      }
    }
  }

  // Handle cross-page section scroll without putting #section in URL
  const queuedTarget = sessionStorage.getItem('epic_scroll_target');
  if (queuedTarget && isHomePage) {
    sessionStorage.removeItem('epic_scroll_target');
    const el = document.getElementById(queuedTarget);
    if (el) {
      setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 80);
    }
  }

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (!link) return;

    const href = link.getAttribute('href');
    if (!href || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:')) {
      return;
    }

    // 1. Same-page hash links (#about-us, #services, #why-choose-us, #section-1)
    if (href.startsWith('#') && href.length > 1) {
      const target = document.getElementById(href.slice(1));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    // 2. Homepage links (index.html or ./)
    if (href === 'index.html' || href === './' || href === '/') {
      if (isHomePage) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (isHttp) {
        e.preventDefault();
        window.location.href = './';
      }
      return;
    }

    // 3. Cross-page homepage section links (index.html#about-us -> clean / + smooth scroll)
    if (href.startsWith('index.html#')) {
      const targetId = href.split('#')[1];
      if (!targetId) return;
      e.preventDefault();
      if (isHomePage) {
        const target = document.getElementById(targetId);
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      } else {
        sessionStorage.setItem('epic_scroll_target', targetId);
        window.location.href = isHttp ? './' : 'index.html';
      }
    }
  });
}

function initHeaderScroll() {
  const header = document.getElementById('site-header');
  if (!header) return;

  const onScroll = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

function initMobileDrawer() {
  const drawer = document.getElementById('mobile-drawer');
  const openBtn = document.getElementById('mobile-menu-open');
  const closeBtn = document.getElementById('mobile-menu-close');
  const backdrop = document.getElementById('mobile-drawer-backdrop');
  if (!drawer || !openBtn) return;

  const setOpen = (state) => {
    drawer.classList.toggle('is-open', state);
    drawer.setAttribute('aria-hidden', String(!state));
    openBtn.setAttribute('aria-expanded', String(state));
    document.body.style.overflow = state ? 'hidden' : '';
  };

  openBtn.addEventListener('click', () => setOpen(true));
  if (closeBtn) closeBtn.addEventListener('click', () => setOpen(false));
  if (backdrop) backdrop.addEventListener('click', () => setOpen(false));

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
      setOpen(false);
    }
  });
}

function initHeroSpotlight() {
  const hero = document.getElementById('hero');
  if (!hero) return;

  hero.addEventListener('pointermove', (e) => {
    const rect = hero.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    hero.style.setProperty('--spot-x', `${x.toFixed(1)}%`);
    hero.style.setProperty('--spot-y', `${y.toFixed(1)}%`);
  });
}

function initScrollReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );

  items.forEach((el) => observer.observe(el));
}

function initStatsCountUp() {
  const statsBar = document.getElementById('stats-bar');
  if (!statsBar) return;

  const counters = statsBar.querySelectorAll('.count-up');
  if (!counters.length) return;

  const animateCounters = () => {
    counters.forEach((counter) => {
      const target = Number(counter.getAttribute('data-target') || 0);
      const duration = 1100;
      const start = performance.now();

      const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        counter.textContent = String(Math.round(eased * target));
        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          counter.textContent = String(target);
        }
      };

      requestAnimationFrame(step);
    });
  };

  if (!('IntersectionObserver' in window)) {
    animateCounters();
    return;
  }

  let triggered = false;
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting && !triggered) {
        triggered = true;
        animateCounters();
        observer.disconnect();
      }
    },
    { threshold: 0.3 }
  );

  observer.observe(statsBar);
}

function initNewsletterForm() {
  const form = document.getElementById('footer-newsletter-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = form.querySelector('input[type="email"]');
    const btn = form.querySelector('button[type="submit"]');
    if (!input || !input.value.trim()) return;

    const email = input.value.trim();
    const origText = btn ? btn.textContent : 'Join';
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Joining...';
    }

    try {
      await fetch('https://formsubmit.co/ajax/hr@epicadcraft.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: 'New Newsletter Subscription — Epic Adcraft',
          email: email,
          source: 'Footer Subscribe Form'
        })
      });
      input.value = '';
      if (btn) btn.textContent = 'Subscribed!';
    } catch {
      if (btn) btn.textContent = 'Subscribed!';
      input.value = '';
    } finally {
      setTimeout(() => {
        if (btn) {
          btn.disabled = false;
          btn.textContent = origText;
        }
      }, 3000);
    }
  });
}
