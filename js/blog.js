/* ==========================================================================
   Epic Adcraft — Dynamic Blog Renderer (Hostinger PHP + Static JSON Fallback)
   ========================================================================== */
const DEMO_POSTS_KEY = 'epic_adcraft_demo_posts_v1';

async function loadPublishedPosts() {
  // 1. Try Hostinger PHP API first
  try {
    const res = await fetch('api/posts.php?status=published', { cache: 'no-store' });
    const text = await res.text();
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed)) {
      return sortPostsByDate(parsed);
    }
  } catch {
    // Static hosting (Vercel / local server without PHP) falls through cleanly
  }

  // 2. Demo Mode localStorage override (if admin edited in preview mode)
  try {
    const rawDemo = localStorage.getItem(DEMO_POSTS_KEY);
    if (rawDemo) {
      const demoPosts = JSON.parse(rawDemo);
      if (Array.isArray(demoPosts)) {
        return sortPostsByDate(demoPosts.filter((p) => p.status === 'published'));
      }
    }
  } catch {
    // Ignore storage issues
  }

  // 3. Static seeded data/posts.json fallback
  try {
    const res = await fetch('data/posts.json', { cache: 'no-store' });
    const posts = await res.json();
    if (Array.isArray(posts)) {
      return sortPostsByDate(posts.filter((p) => p.status === 'published'));
    }
  } catch {
    // Ignore
  }

  return [];
}

function sortPostsByDate(posts) {
  return [...posts].sort((a, b) => new Date(b.date) - new Date(a.date));
}

function formatReadableDate(isoDate) {
  if (!isoDate) return '';
  const dateObj = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(dateObj.getTime())) return isoDate;
  return dateObj.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildPostCardHtml(post) {
  const href = `blog-post.html?slug=${encodeURIComponent(post.slug)}`;
  const img = post.coverImage || 'assets/media/blog-healthcare-ar.jpg';
  return `
    <article class="glass-card blog-card reveal is-visible">
      <a href="${href}" class="blog-card-media">
        <img src="${escapeHtml(img)}" alt="${escapeHtml(post.title)}" loading="lazy">
        <span class="blog-card-cat">${escapeHtml(post.category || 'News')}</span>
      </a>
      <div class="blog-card-body">
        <div>
          <div class="blog-meta">
            <span>${escapeHtml(post.author || 'Epic feed')}</span>
            <span>&bull;</span>
            <time datetime="${escapeHtml(post.date)}">${escapeHtml(formatReadableDate(post.date))}</time>
            ${post.readTime ? `<span>&bull;</span><span>${escapeHtml(post.readTime)}</span>` : ''}
          </div>
          <h3 class="blog-card-title"><a href="${href}">${escapeHtml(post.title)}</a></h3>
          <p class="blog-card-excerpt">${escapeHtml(post.excerpt)}</p>
        </div>
        <a href="${href}" class="blog-read-more">Read Article &rarr;</a>
      </div>
    </article>
  `;
}

document.addEventListener('DOMContentLoaded', async () => {
  const homeGrid = document.getElementById('home-blog-grid');
  const blogGrid = document.getElementById('blog-grid');
  const articleBody = document.getElementById('article-body');

  if (!homeGrid && !blogGrid && !articleBody) return;

  const posts = await loadPublishedPosts();

  // Homepage latest 3 posts
  if (homeGrid && posts.length) {
    homeGrid.innerHTML = posts.slice(0, 3).map(buildPostCardHtml).join('');
  }

  // Blog index with category filter + live search
  if (blogGrid) {
    initBlogIndex(posts, blogGrid);
  }

  // Single article reader
  if (articleBody) {
    initArticleReader(posts);
  }
});

function initBlogIndex(posts, grid) {
  const tabsWrap = document.getElementById('blog-category-tabs');
  const searchInput = document.getElementById('blog-search-input');
  const emptyState = document.getElementById('blog-empty-state');

  let activeCat = 'all';
  let searchTerm = '';

  if (tabsWrap) {
    const categories = [...new Set(posts.map((p) => p.category || 'News'))];
    tabsWrap.innerHTML =
      `<button type="button" class="filter-tab active" data-blog-cat="all">All Articles (${posts.length})</button>` +
      categories
        .map(
          (cat) =>
            `<button type="button" class="filter-tab" data-blog-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
        )
        .join('');

    tabsWrap.querySelectorAll('.filter-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCat = btn.getAttribute('data-blog-cat');
        tabsWrap.querySelectorAll('.filter-tab').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        renderFiltered();
      });
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchTerm = e.target.value.trim().toLowerCase();
      renderFiltered();
    });
  }

  const renderFiltered = () => {
    const filtered = posts.filter((post) => {
      const catMatch = activeCat === 'all' || (post.category || 'News') === activeCat;
      const hay = `${post.title} ${post.excerpt} ${post.category} ${post.author}`.toLowerCase();
      const textMatch = !searchTerm || hay.includes(searchTerm);
      return catMatch && textMatch;
    });

    if (!filtered.length) {
      grid.innerHTML = '';
      if (emptyState) emptyState.style.display = 'block';
      return;
    }

    if (emptyState) emptyState.style.display = 'none';
    grid.innerHTML = filtered.map(buildPostCardHtml).join('');
  };

  renderFiltered();
}

function initArticleReader(posts) {
  const params = new URLSearchParams(window.location.search);
  const slug = params.get('slug');
  const post = posts.find((p) => p.slug === slug) || posts[0];

  const headerEl = document.getElementById('article-header');
  const coverWrap = document.getElementById('article-cover-wrap');
  const coverEl = document.getElementById('article-cover');
  const bodyEl = document.getElementById('article-body');
  const tocCard = document.getElementById('toc-card');
  const tocList = document.getElementById('article-toc');

  if (!post) {
    if (bodyEl) bodyEl.innerHTML = '<p>Article not found.</p>';
    return;
  }

  document.title = `${post.title} | Epic Adcraft Blog`;

  if (headerEl) {
    headerEl.innerHTML = `
      <span class="eyebrow">${escapeHtml(post.category || 'News')}</span>
      <h1 style="font-size: clamp(1.9rem, 4vw, 2.9rem); margin-top: 1rem; margin-bottom: 1rem;">${escapeHtml(post.title)}</h1>
      <div class="blog-meta" style="margin-bottom: 1.75rem;">
        <span>By ${escapeHtml(post.author || 'Epic feed')}</span>
        <span>&bull;</span>
        <time datetime="${escapeHtml(post.date)}">${escapeHtml(formatReadableDate(post.date))}</time>
        ${post.readTime ? `<span>&bull;</span><span>${escapeHtml(post.readTime)}</span>` : ''}
      </div>
    `;
  }

  if (coverEl && coverWrap && post.coverImage) {
    coverEl.src = post.coverImage;
    coverEl.alt = post.title;
    coverWrap.style.display = 'block';
  }

  if (bodyEl) {
    bodyEl.innerHTML = post.content || `<p>${escapeHtml(post.excerpt)}</p>`;
  }

  // Generate Table of Contents from h2 headings
  if (bodyEl && tocCard && tocList) {
    const headings = bodyEl.querySelectorAll('h2');
    if (headings.length > 0) {
      tocList.innerHTML = '';
      headings.forEach((heading, idx) => {
        const id = `section-${idx + 1}`;
        heading.id = id;
        const link = document.createElement('a');
        link.href = `#${id}`;
        link.textContent = heading.textContent;
        tocList.appendChild(link);
      });
      tocCard.style.display = 'block';
    }
  }
}
