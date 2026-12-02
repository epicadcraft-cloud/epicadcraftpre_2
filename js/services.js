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
  initServiceFilters();
  initServiceModal();
});

function initServiceFilters() {
  const tabs = document.querySelectorAll('.filter-tab[data-filter]');
  const cards = document.querySelectorAll('.service-card[data-category]');
  if (!tabs.length || !cards.length) return;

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
    });
  });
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
