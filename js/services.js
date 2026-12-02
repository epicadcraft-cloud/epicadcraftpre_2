/* ==========================================================================
   Epic Adcraft — Interactive Services Filtering & Detail Modal
   ========================================================================== */
const SERVICES_META = {
  'digital-marketing': {
    title: 'Digital Marketing',
    category: 'Marketing & Growth',
    image: 'assets/media/futuristic-business.jpg',
    description:
      'Digital Marketing is the promotion of a business through online channels like social media, search engines, websites, and ads to reach, engage, and convert customers.',
    highlights: [
      'Full-funnel acquisition strategy',
      'Multi-channel campaign analytics',
      'Audience targeting & retargeting',
      'Monthly ROI & growth reporting'
    ]
  },
  branding: {
    title: 'Branding',
    category: 'Brand & Creative',
    image: 'assets/media/brand-design-studio.jpg',
    description:
      'Branding is the process of creating a unique identity for a business through design, messaging, and strategy, making it recognizable, memorable, and trusted by its audience.',
    highlights: [
      'Logo & visual identity systems',
      'Brand voice & positioning strategy',
      'Comprehensive brand guidelines',
      'Packaging & collateral design'
    ]
  },
  'ui-ux-designing': {
    title: 'UI/UX Designing',
    category: 'Web & UX',
    image: 'assets/media/creative-workspace.jpg',
    description:
      'UI/UX Design is the process of creating visually appealing and user-friendly digital experiences that ensure smooth interaction and customer satisfaction.',
    highlights: [
      'User research & journey mapping',
      'Interactive Figma wireframes',
      'Design systems & prototypes',
      'Conversion-focused usability'
    ]
  },
  'content-production': {
    title: 'Content Production',
    category: 'Brand & Creative',
    image: 'assets/media/social-campaign.jpg',
    description:
      'Content Production is the creation of engaging visuals, videos, and written content that communicate your brand message and connect with your audience.',
    highlights: [
      'Creative campaign copywriting',
      'Short-form reels & motion graphics',
      'Product & lifestyle photography',
      'Editorial & storytelling assets'
    ]
  },
  'social-media-marketing': {
    title: 'Social Media Marketing',
    category: 'Marketing & Growth',
    image: 'assets/media/social-campaign.jpg',
    description:
      'Social Media Marketing is the use of social platforms to promote your brand, engage your audience, and drive growth through strategic content and campaigns.',
    highlights: [
      'Content calendars & creative grids',
      'Instagram, LinkedIn & Meta growth',
      'Community management & engagement',
      'Paid social boost & lead campaigns'
    ]
  },
  'website-design': {
    title: 'Website Design',
    category: 'Web & UX',
    image: 'assets/media/futuristic-business.jpg',
    description:
      'Website Design is the creation of visually appealing, responsive, and user-friendly websites that represent your brand and drive conversions.',
    highlights: [
      'Mobile-first responsive architecture',
      'Fast-loading performance build',
      'SEO-ready semantic markup',
      'Custom CMS & lead capture forms'
    ]
  },
  seo: {
    title: 'Search Engine Optimisation (SEO)',
    category: 'Marketing & Growth',
    image: 'assets/media/boardroom-strategy.png',
    description:
      'Search Engine Optimisation (SEO) is the process of improving your website’s visibility on search engines to attract organic traffic and grow your business.',
    highlights: [
      'Technical & on-page SEO audits',
      'Local SEO & Google Maps ranking',
      'High-intent keyword strategy',
      'Authority content & link building'
    ]
  },
  'influencer-marketing': {
    title: 'Influencer Marketing',
    category: 'Marketing & Growth',
    image: 'assets/media/boardroom-strategy.png',
    description:
      'Influencer Marketing is the strategy of collaborating with trusted creators to promote your brand, build credibility, and reach a wider audience.',
    highlights: [
      'Creator scouting & vetting',
      'Campaign scripting & direction',
      'Regional Kerala & GCC creator reach',
      'Engagement & conversion tracking'
    ]
  },
  'google-ads': {
    title: 'Google Ads (PPC)',
    category: 'Marketing & Growth',
    image: 'assets/media/futuristic-business.jpg',
    description:
      'Google Ads (PPC) is a paid advertising strategy that drives instant traffic and leads by placing your business at the top of search results through targeted campaigns.',
    highlights: [
      'Search, Display & YouTube ads',
      'High-intent keyword bidding',
      'Landing page conversion alignment',
      'Transparent CPL & ROAS tracking'
    ]
  },
  'video-production': {
    title: 'Video Production',
    category: 'Brand & Creative',
    image: 'assets/media/creative-workspace.jpg',
    description:
      'Video Production is the creation of high-quality visual content that tells your brand story, captures attention, and drives engagement.',
    highlights: [
      'Commercial brand films & ad shoots',
      '2D/3D animation & motion design',
      'Color grading & sound engineering',
      'Reels & multi-format deliverables'
    ]
  }
};

document.addEventListener('DOMContentLoaded', () => {
  initServicesSliderAndFilters();
  initServiceModal();
});

function initServicesSliderAndFilters() {
  const track = document.getElementById('services-grid');
  const tabs = document.querySelectorAll('.filter-tab[data-filter]');
  const cards = Array.from(document.querySelectorAll('.service-card[data-category]'));
  const prevBtn = document.getElementById('services-prev');
  const nextBtn = document.getElementById('services-next');
  const dotsWrap = document.getElementById('services-dots');
  if (!track || !cards.length) return;

  let currentIndex = 0;

  const getVisibleCards = () => cards.filter((c) => !c.classList.contains('is-hidden'));

  const getPerView = () => {
    if (window.innerWidth <= 640) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 3;
  };

  const renderSlider = () => {
    const visible = getVisibleCards();
    const perView = getPerView();
    const maxIndex = Math.max(0, visible.length - perView);
    if (currentIndex > maxIndex) currentIndex = maxIndex;

    const firstCard = visible[0];
    if (firstCard) {
      const gap = parseFloat(window.getComputedStyle(track).columnGap || window.getComputedStyle(track).gap || '21.6');
      const stepWidth = firstCard.getBoundingClientRect().width + gap;
      track.style.transform = `translateX(-${currentIndex * stepWidth}px)`;
    } else {
      track.style.transform = 'translateX(0)';
    }

    if (prevBtn) prevBtn.disabled = currentIndex <= 0;
    if (nextBtn) nextBtn.disabled = currentIndex >= maxIndex;

    if (dotsWrap) {
      const totalStops = maxIndex + 1;
      if (totalStops <= 1) {
        dotsWrap.innerHTML = '';
      } else {
        dotsWrap.innerHTML = Array.from({ length: totalStops }, (_, i) =>
          `<button type="button" class="services-dot ${i === currentIndex ? 'active' : ''}" data-slide="${i}" aria-label="Show services starting at ${i + 1}"></button>`
        ).join('');

        dotsWrap.querySelectorAll('.services-dot').forEach((dot) => {
          dot.addEventListener('click', () => {
            currentIndex = Number(dot.getAttribute('data-slide'));
            renderSlider();
          });
        });
      }
    }
  };

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (currentIndex > 0) {
        currentIndex -= 1;
        renderSlider();
      }
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const maxIndex = Math.max(0, getVisibleCards().length - getPerView());
      if (currentIndex < maxIndex) {
        currentIndex += 1;
        renderSlider();
      }
    });
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.getAttribute('data-filter');

      tabs.forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      cards.forEach((card) => {
        const match = filter === 'all' || card.getAttribute('data-category') === filter;
        card.classList.toggle('is-hidden', !match);
        if (match) card.classList.add('is-visible');
      });

      currentIndex = 0;
      renderSlider();
    });
  });

  // Touch swipe support on mobile/tablet
  let touchStartX = 0;
  track.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });

  track.addEventListener('touchend', (e) => {
    const delta = e.changedTouches[0].clientX - touchStartX;
    const maxIndex = Math.max(0, getVisibleCards().length - getPerView());
    if (delta < -45 && currentIndex < maxIndex) {
      currentIndex += 1;
      renderSlider();
    } else if (delta > 45 && currentIndex > 0) {
      currentIndex -= 1;
      renderSlider();
    }
  }, { passive: true });

  window.addEventListener('resize', renderSlider);
  renderSlider();
}

function initServiceModal() {
  const modal = document.getElementById('service-modal');
  if (!modal) return;

  const imgEl = document.getElementById('modal-service-img');
  const catEl = document.getElementById('modal-service-cat');
  const titleEl = document.getElementById('modal-service-title');
  const descEl = document.getElementById('modal-service-desc');
  const listEl = document.getElementById('modal-service-highlights');
  const bookEl = document.getElementById('modal-service-book');
  const closeBtn = document.getElementById('modal-service-close');
  const dismissBtn = document.getElementById('modal-service-dismiss');

  const closeModal = () => {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  const openModal = (serviceId) => {
    const data = SERVICES_META[serviceId];
    if (!data) return;

    if (imgEl) {
      imgEl.src = data.image;
      imgEl.alt = `${data.title} — Epic Adcraft`;
    }
    if (catEl) catEl.textContent = data.category;
    if (titleEl) titleEl.textContent = data.title;
    if (descEl) descEl.textContent = data.description;
    if (listEl) {
      listEl.innerHTML = data.highlights
        .map(
          (item) =>
            `<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg><span>${item}</span></li>`
        )
        .join('');
    }
    if (bookEl) {
      bookEl.href = `contact-us.html?service=${encodeURIComponent(data.title)}`;
    }

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  document.querySelectorAll('[data-open-service]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openModal(btn.getAttribute('data-open-service'));
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (dismissBtn) dismissBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      closeModal();
    }
  });
}
