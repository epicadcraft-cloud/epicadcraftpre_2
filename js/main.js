/* ==========================================================================
   Epic Adcraft — Global UI Interactions
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  initHeaderScroll();
  initMobileDrawer();
  initHeroSpotlight();
  initScrollReveal();
  initStatsCountUp();
  initNewsletterForm();
});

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
