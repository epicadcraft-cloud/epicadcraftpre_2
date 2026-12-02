/* ==========================================================================
   Epic Adcraft — Accessible Client Reviews Carousel
   ========================================================================== */
const TESTIMONIALS = [
  {
    name: 'Anna Elizabeth',
    role: 'HR Executive',
    avatar: 'assets/clients/client-anna.jpeg',
    quote:
      '“Epic Adcraft delivered exactly what we needed. The team understood our vision clearly and handled everything with great care and professionalism.”'
  },
  {
    name: 'Rahul Sivaram',
    role: 'Team Manager',
    avatar: 'assets/clients/client-rahul.jpeg',
    quote:
      '“Working with them was smooth and easy. Their ideas were very creative, and the final results really helped improve our brand presence.”'
  },
  {
    name: 'Jacob Joy',
    role: 'HR Manager',
    avatar: 'assets/clients/client-jacob.jpeg',
    quote:
      '“The team was responsive and supportive throughout. They managed the project well and delivered quality work within the expected time.”'
  },
  {
    name: 'Sara Ashraf',
    role: 'Client Relationship Manager',
    avatar: 'assets/clients/client-sara.jpeg',
    quote:
      '“Very professional and easy to work with. They paid attention to details and made sure the final output matched our expectations perfectly.”'
  },
  {
    name: 'Abhirami S',
    role: 'Account Manager',
    avatar: 'assets/clients/client-abhirami.jpeg',
    quote:
      '“Great experience overall with Epic Adcraft. The team communicated clearly, shared valuable ideas, and delivered results that made a difference.”'
  }
];

document.addEventListener('DOMContentLoaded', () => {
  const shell = document.getElementById('testimonials-shell');
  if (!shell) return;

  const quoteEl = document.getElementById('testimonial-quote');
  const avatarEl = document.getElementById('testimonial-avatar');
  const nameEl = document.getElementById('testimonial-name');
  const roleEl = document.getElementById('testimonial-role');
  const dotsEl = document.getElementById('testimonial-dots');
  const prevBtn = document.getElementById('testimonial-prev');
  const nextBtn = document.getElementById('testimonial-next');

  let index = 0;
  let timer = null;

  const renderDots = () => {
    if (!dotsEl) return;
    dotsEl.innerHTML = TESTIMONIALS.map(
      (item, i) =>
        `<button type="button" class="testimonial-avatar-pill ${i === index ? 'active' : ''}" data-index="${i}" aria-label="Show review by ${item.name}">
          <img src="${item.avatar}" alt="${item.name}">
          <span>${item.name.split(' ')[0]}</span>
        </button>`
    ).join('');

    dotsEl.querySelectorAll('.testimonial-avatar-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        index = Number(pill.getAttribute('data-index'));
        renderSlide();
        restartAuto();
      });
    });
  };

  const renderSlide = () => {
    const item = TESTIMONIALS[index];
    if (quoteEl) quoteEl.textContent = item.quote;
    if (avatarEl) {
      avatarEl.src = item.avatar;
      avatarEl.alt = `${item.name} — ${item.role}`;
    }
    if (nameEl) nameEl.textContent = item.name;
    if (roleEl) roleEl.textContent = item.role;
    renderDots();
  };

  const next = () => {
    index = (index + 1) % TESTIMONIALS.length;
    renderSlide();
  };

  const prev = () => {
    index = (index - 1 + TESTIMONIALS.length) % TESTIMONIALS.length;
    renderSlide();
  };

  const restartAuto = () => {
    if (timer) clearInterval(timer);
    timer = setInterval(next, 6000);
  };

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      prev();
      restartAuto();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      next();
      restartAuto();
    });
  }

  shell.addEventListener('mouseenter', () => {
    if (timer) clearInterval(timer);
  });
  shell.addEventListener('mouseleave', restartAuto);

  renderSlide();
  restartAuto();
});
