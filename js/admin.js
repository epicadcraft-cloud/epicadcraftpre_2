/* ==========================================================================
   Epic Adcraft — Admin Dashboard Controller (Live PHP 8.5 + Demo Mode)
   ========================================================================== */
const DEMO_POSTS_KEY = 'epic_adcraft_demo_posts_v1';
const DEMO_SESSION_KEY = 'epic_adcraft_demo_session_v1';
const DEMO_PASSWORD_KEY = 'epic_adcraft_demo_pw_v1';

const state = {
  mode: 'demo', // 'live' (Hostinger PHP) | 'demo' (Vercel / static preview)
  posts: [],
  slugTouched: false
};

document.addEventListener('DOMContentLoaded', async () => {
  await detectRuntimeMode();
  bindAuthViews();
  bindDashboardNavigation();
  bindEditorActions();
  bindSettingsActions();

  const params = new URLSearchParams(window.location.search);
  const resetToken = params.get('reset_token');
  if (resetToken) {
    showResetPasswordView(resetToken);
    return;
  }

  await checkSessionAndBoot();
});

async function detectRuntimeMode() {
  try {
    const res = await fetch('api/auth.php?action=session', { cache: 'no-store' });
    const text = await res.text();
    const json = JSON.parse(text);
    if (json && json.mode === 'live') {
      state.mode = 'live';
      return;
    }
  } catch {
    state.mode = 'demo';
  }
}

function showModeBanner() {
  const authBanner = document.getElementById('auth-mode-banner');
  const dashBanner = document.getElementById('dash-mode-banner');
  if (state.mode === 'demo') {
    const msg =
      '<strong>Demo Preview Mode (Static Hosting):</strong> PHP is inactive on static previews. You can sign in (<code>admin</code> / <code>EpicAdcraft@2026</code>) and test creating, editing, or deleting posts in your browser. Upload to Hostinger <code>public_html</code> for live server publishing.';
    if (authBanner) {
      authBanner.innerHTML = msg;
      authBanner.style.display = 'block';
    }
    if (dashBanner) {
      dashBanner.innerHTML = msg;
      dashBanner.style.display = 'block';
    }
  }
}

async function checkSessionAndBoot() {
  showModeBanner();

  if (state.mode === 'live') {
    try {
      const res = await fetch('api/auth.php?action=session', { cache: 'no-store' });
      const data = await res.json();
      if (data.authenticated) {
        await enterDashboard();
        return;
      }
    } catch {
      // Fall through to login view
    }
  } else {
    if (sessionStorage.getItem(DEMO_SESSION_KEY) === 'true') {
      await enterDashboard();
      return;
    }
  }

  document.getElementById('admin-auth-view').style.display = 'flex';
  document.getElementById('admin-dashboard-view').style.display = 'none';
}

function bindAuthViews() {
  const loginForm = document.getElementById('login-form');
  const forgotForm = document.getElementById('forgot-form');
  const showForgotBtn = document.getElementById('show-forgot-btn');
  const backLoginBtn = document.getElementById('back-to-login-btn');

  if (showForgotBtn) {
    showForgotBtn.addEventListener('click', () => {
      loginForm.style.display = 'none';
      forgotForm.style.display = 'block';
    });
  }

  if (backLoginBtn) {
    backLoginBtn.addEventListener('click', () => {
      forgotForm.style.display = 'none';
      loginForm.style.display = 'block';
    });
  }

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = document.getElementById('login-username').value.trim();
      const password = document.getElementById('login-password').value;

      if (state.mode === 'live') {
        try {
          const res = await fetch('api/auth.php?action=login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || 'Sign in failed');
          await enterDashboard();
        } catch (err) {
          setFeedback('login-feedback', 'error', err.message);
        }
      } else {
        const expectedPw = localStorage.getItem(DEMO_PASSWORD_KEY) || 'EpicAdcraft@2026';
        const validUser = username.toLowerCase() === 'admin' || username.toLowerCase() === 'hr@epicadcraft.com';
        if (validUser && password === expectedPw) {
          sessionStorage.setItem(DEMO_SESSION_KEY, 'true');
          await enterDashboard();
        } else {
          setFeedback('login-feedback', 'error', 'Invalid credentials. Demo login: admin / EpicAdcraft@2026');
        }
      }
    });
  }

  if (forgotForm) {
    forgotForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('forgot-email').value.trim();
      if (state.mode === 'live') {
        try {
          const res = await fetch('api/auth.php?action=forgot_password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email })
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || 'Request failed');
          setFeedback('forgot-feedback', 'success', data.message);
        } catch (err) {
          setFeedback('forgot-feedback', 'error', err.message);
        }
      } else {
        setFeedback(
          'forgot-feedback',
          'success',
          `Demo Mode: On Hostinger PHP, a password reset link is emailed directly to ${email}.`
        );
      }
    });
  }
}

function showResetPasswordView(token) {
  showModeBanner();
  document.getElementById('login-form').style.display = 'none';
  document.getElementById('forgot-form').style.display = 'none';
  const resetForm = document.getElementById('reset-form');
  resetForm.style.display = 'block';

  resetForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const newPassword = document.getElementById('reset-new-pw').value;
    const confirmPassword = document.getElementById('reset-confirm-pw').value;
    if (newPassword !== confirmPassword) {
      setFeedback('reset-feedback', 'error', 'Passwords do not match.');
      return;
    }

    try {
      const res = await fetch('api/auth.php?action=reset_password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Reset failed');
      setFeedback('reset-feedback', 'success', data.message);
      setTimeout(() => {
        window.location.href = 'admin.html';
      }, 1800);
    } catch (err) {
      setFeedback('reset-feedback', 'error', err.message);
    }
  });
}

async function enterDashboard() {
  document.getElementById('admin-auth-view').style.display = 'none';
  document.getElementById('admin-dashboard-view').style.display = 'grid';
  showModeBanner();
  await loadAdminPosts();
  switchAdminTab('posts');
}

async function loadAdminPosts() {
  if (state.mode === 'live') {
    const res = await fetch('api/posts.php?status=all', { cache: 'no-store' });
    state.posts = await res.json();
  } else {
    const stored = localStorage.getItem(DEMO_POSTS_KEY);
    if (stored) {
      state.posts = JSON.parse(stored);
    } else {
      const res = await fetch('data/posts.json', { cache: 'no-store' });
      state.posts = await res.json();
      localStorage.setItem(DEMO_POSTS_KEY, JSON.stringify(state.posts));
    }
  }
  renderAdminPostsTable();
}

function renderAdminPostsTable(searchFilter = '') {
  const tbody = document.getElementById('admin-posts-tbody');
  const kpiTotal = document.getElementById('kpi-total');
  const kpiPub = document.getElementById('kpi-published');
  const kpiDraft = document.getElementById('kpi-drafts');
  const kpiCat = document.getElementById('kpi-categories');

  const publishedCount = state.posts.filter((p) => p.status === 'published').length;
  const draftCount = state.posts.length - publishedCount;
  const categoriesCount = new Set(state.posts.map((p) => p.category || 'News')).size;

  if (kpiTotal) kpiTotal.textContent = String(state.posts.length);
  if (kpiPub) kpiPub.textContent = String(publishedCount);
  if (kpiDraft) kpiDraft.textContent = String(draftCount);
  if (kpiCat) kpiCat.textContent = String(categoriesCount);

  const term = searchFilter.trim().toLowerCase();
  const filtered = state.posts.filter((p) => {
    if (!term) return true;
    return `${p.title} ${p.category} ${p.author}`.toLowerCase().includes(term);
  });

  if (!tbody) return;
  if (!filtered.length) {
    tbody.innerHTML = '<tr><td colspan="5" style="color: var(--text-muted); text-align:center; padding: 2rem;">No posts found.</td></tr>';
    return;
  }

  tbody.innerHTML = filtered
    .map(
      (post) => `
    <tr>
      <td>
        <strong style="display:block; color:#fff;">${escapeAdminHtml(post.title)}</strong>
        <span style="font-size:0.78rem; color:var(--text-muted);">/${escapeAdminHtml(post.slug)}</span>
      </td>
      <td>${escapeAdminHtml(post.category || 'News')}</td>
      <td>${escapeAdminHtml(post.date)}</td>
      <td>
        <span class="status-badge ${post.status === 'published' ? 'published' : 'draft'}">
          ${post.status === 'published' ? 'Published' : 'Draft'}
        </span>
      </td>
      <td>
        <div class="row-actions">
          <button type="button" class="icon-btn" data-edit-id="${escapeAdminHtml(post.id)}">Edit</button>
          <button type="button" class="icon-btn" data-toggle-id="${escapeAdminHtml(post.id)}">
            ${post.status === 'published' ? 'Unpublish' : 'Publish'}
          </button>
          <a href="blog-post.html?slug=${encodeURIComponent(post.slug)}" target="_blank" rel="noopener noreferrer" class="icon-btn">View</a>
          <button type="button" class="icon-btn danger" data-delete-id="${escapeAdminHtml(post.id)}">Delete</button>
        </div>
      </td>
    </tr>
  `
    )
    .join('');

  tbody.querySelectorAll('[data-edit-id]').forEach((btn) => {
    btn.addEventListener('click', () => openPostInEditor(btn.getAttribute('data-edit-id')));
  });
  tbody.querySelectorAll('[data-toggle-id]').forEach((btn) => {
    btn.addEventListener('click', () => togglePostStatus(btn.getAttribute('data-toggle-id')));
  });
  tbody.querySelectorAll('[data-delete-id]').forEach((btn) => {
    btn.addEventListener('click', () => deletePost(btn.getAttribute('data-delete-id')));
  });
}

function bindDashboardNavigation() {
  document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.getAttribute('data-admin-tab');
      if (tab === 'editor') resetEditorForm();
      switchAdminTab(tab);
    });
  });

  const topNewBtn = document.getElementById('topbar-new-post-btn');
  if (topNewBtn) {
    topNewBtn.addEventListener('click', () => {
      resetEditorForm();
      switchAdminTab('editor');
    });
  }

  const cancelBtn = document.getElementById('editor-cancel-btn');
  if (cancelBtn) {
    cancelBtn.addEventListener('click', () => switchAdminTab('posts'));
  }

  const searchInput = document.getElementById('admin-search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => renderAdminPostsTable(e.target.value));
  }

  const logoutBtn = document.getElementById('admin-logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      if (state.mode === 'live') {
        await fetch('api/auth.php?action=logout', { method: 'POST' });
      } else {
        sessionStorage.removeItem(DEMO_SESSION_KEY);
      }
      window.location.reload();
    });
  }
}

function switchAdminTab(tabName) {
  document.querySelectorAll('.admin-nav-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-admin-tab') === tabName);
  });
  document.querySelectorAll('.admin-view').forEach((view) => {
    view.classList.toggle('active', view.id === `tab-${tabName}`);
  });
}

function resetEditorForm() {
  document.getElementById('editor-heading').textContent = 'Write New Article';
  document.getElementById('post-id').value = '';
  document.getElementById('post-title').value = '';
  document.getElementById('post-slug').value = '';
  document.getElementById('post-excerpt').value = '';
  document.getElementById('post-content').value = '<p>Write your article introduction here...</p>\n\n<h2>Key Strategy</h2>\n<p>Explain your insights here.</p>';
  document.getElementById('post-status').value = 'published';
  document.getElementById('post-category').value = 'Digital Marketing';
  document.getElementById('post-author').value = 'Epic feed';
  document.getElementById('post-date').value = new Date().toISOString().slice(0, 10);
  document.getElementById('post-read-time').value = '4 min read';
  document.getElementById('post-cover-url').value = 'assets/media/blog-healthcare-ar.jpg';
  document.getElementById('post-cover-preview').src = 'assets/media/blog-healthcare-ar.jpg';
  state.slugTouched = false;
  clearFeedback('editor-feedback');
}

function openPostInEditor(postId) {
  const post = state.posts.find((p) => p.id === postId);
  if (!post) return;

  document.getElementById('editor-heading').textContent = 'Edit Article';
  document.getElementById('post-id').value = post.id;
  document.getElementById('post-title').value = post.title;
  document.getElementById('post-slug').value = post.slug;
  document.getElementById('post-excerpt').value = post.excerpt;
  document.getElementById('post-content').value = post.content;
  document.getElementById('post-status').value = post.status || 'published';
  document.getElementById('post-category').value = post.category || 'News';
  document.getElementById('post-author').value = post.author || 'Epic feed';
  document.getElementById('post-date').value = post.date || new Date().toISOString().slice(0, 10);
  document.getElementById('post-read-time').value = post.readTime || '4 min read';
  const cover = post.coverImage || 'assets/media/blog-healthcare-ar.jpg';
  document.getElementById('post-cover-url').value = cover;
  document.getElementById('post-cover-preview').src = cover;
  state.slugTouched = true;
  clearFeedback('editor-feedback');
  switchAdminTab('editor');
}

function bindEditorActions() {
  const titleInput = document.getElementById('post-title');
  const slugInput = document.getElementById('post-slug');
  const coverUrlInput = document.getElementById('post-cover-url');
  const coverPreview = document.getElementById('post-cover-preview');
  const coverFileInput = document.getElementById('post-cover-file');
  const contentArea = document.getElementById('post-content');
  const form = document.getElementById('post-editor-form');

  if (titleInput && slugInput) {
    titleInput.addEventListener('input', () => {
      if (!state.slugTouched) {
        slugInput.value = titleInput.value
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');
      }
    });
    slugInput.addEventListener('input', () => {
      state.slugTouched = true;
    });
  }

  if (coverUrlInput && coverPreview) {
    coverUrlInput.addEventListener('input', () => {
      coverPreview.src = coverUrlInput.value.trim() || 'assets/media/blog-healthcare-ar.jpg';
    });
  }

  if (coverFileInput) {
    coverFileInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const statusEl = document.getElementById('upload-status');
      if (statusEl) statusEl.textContent = 'Uploading image...';

      if (state.mode === 'live') {
        const fd = new FormData();
        fd.append('image', file);
        try {
          const res = await fetch('api/upload.php', { method: 'POST', body: fd });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || 'Upload failed');
          coverUrlInput.value = data.url;
          coverPreview.src = data.url;
          if (statusEl) statusEl.textContent = `Uploaded to ${data.url}`;
        } catch (err) {
          if (statusEl) statusEl.textContent = err.message;
        }
      } else {
        const reader = new FileReader();
        reader.onload = () => {
          coverUrlInput.value = reader.result;
          coverPreview.src = reader.result;
          if (statusEl) statusEl.textContent = 'Demo Mode: Preview image loaded in browser.';
        };
        reader.readAsDataURL(file);
      }
    });
  }

  // Formatting toolbar buttons
  document.querySelectorAll('.rich-btn[data-tag]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tag = btn.getAttribute('data-tag');
      const start = contentArea.selectionStart;
      const end = contentArea.selectionEnd;
      const selected = contentArea.value.slice(start, end) || 'Text here';
      const snippet =
        tag === 'ul'
          ? `\n<ul>\n  <li>${selected}</li>\n  <li>Point two</li>\n</ul>\n`
          : `<${tag}>${selected}</${tag}>`;

      contentArea.setRangeText(snippet, start, end, 'end');
      contentArea.focus();
    });
  });

  const inlineImgBtn = document.getElementById('insert-inline-img-btn');
  if (inlineImgBtn) {
    inlineImgBtn.addEventListener('click', () => {
      const url = window.prompt('Enter image URL or path (e.g., assets/media/futuristic-business.jpg):');
      if (!url) return;
      const start = contentArea.selectionStart;
      contentArea.setRangeText(`\n<p><img src="${url.trim()}" alt="Blog visual" style="border-radius:12px;"></p>\n`, start, start, 'end');
    });
  }

  // Live Preview Modal
  const previewBtn = document.getElementById('editor-preview-btn');
  const previewModal = document.getElementById('preview-modal');
  const previewClose = document.getElementById('preview-close-btn');
  if (previewBtn && previewModal) {
    previewBtn.addEventListener('click', () => {
      document.getElementById('preview-title').textContent = titleInput.value || 'Untitled Post';
      document.getElementById('preview-img').src = coverUrlInput.value || 'assets/media/blog-healthcare-ar.jpg';
      document.getElementById('preview-content').innerHTML = contentArea.value;
      previewModal.classList.add('is-open');
      previewModal.setAttribute('aria-hidden', 'false');
    });
  }
  if (previewClose && previewModal) {
    previewClose.addEventListener('click', () => {
      previewModal.classList.remove('is-open');
      previewModal.setAttribute('aria-hidden', 'true');
    });
  }

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        id: document.getElementById('post-id').value.trim(),
        title: titleInput.value.trim(),
        slug: slugInput.value.trim(),
        excerpt: document.getElementById('post-excerpt').value.trim(),
        content: contentArea.value,
        status: document.getElementById('post-status').value,
        category: document.getElementById('post-category').value.trim(),
        author: document.getElementById('post-author').value.trim(),
        date: document.getElementById('post-date').value,
        readTime: document.getElementById('post-read-time').value.trim(),
        coverImage: coverUrlInput.value.trim()
      };

      await savePostRecord(payload);
    });
  }
}

async function savePostRecord(payload) {
  if (state.mode === 'live') {
    try {
      const res = await fetch('api/posts.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save post');
      await loadAdminPosts();
      setFeedback('editor-feedback', 'success', 'Article saved to server successfully!');
      setTimeout(() => switchAdminTab('posts'), 900);
    } catch (err) {
      setFeedback('editor-feedback', 'error', err.message);
    }
  } else {
    const id = payload.id || `post-${Date.now()}`;
    const record = { ...payload, id };
    const idx = state.posts.findIndex((p) => p.id === id);
    if (idx >= 0) {
      state.posts[idx] = record;
    } else {
      state.posts.unshift(record);
    }
    localStorage.setItem(DEMO_POSTS_KEY, JSON.stringify(state.posts));
    renderAdminPostsTable();
    setFeedback('editor-feedback', 'success', 'Demo Mode: Saved in browser! View Public Blog to see it live.');
    setTimeout(() => switchAdminTab('posts'), 900);
  }
}

async function togglePostStatus(postId) {
  const post = state.posts.find((p) => p.id === postId);
  if (!post) return;
  const updated = { ...post, status: post.status === 'published' ? 'draft' : 'published' };
  await savePostRecord(updated);
}

async function deletePost(postId) {
  if (!window.confirm('Are you sure you want to delete this blog post?')) return;

  if (state.mode === 'live') {
    const res = await fetch('api/posts.php?action=delete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: postId })
    });
    if (res.ok) {
      await loadAdminPosts();
    }
  } else {
    state.posts = state.posts.filter((p) => p.id !== postId);
    localStorage.setItem(DEMO_POSTS_KEY, JSON.stringify(state.posts));
    renderAdminPostsTable();
  }
}

function bindSettingsActions() {
  const form = document.getElementById('change-password-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const currentPassword = document.getElementById('current-pw').value;
    const newPassword = document.getElementById('new-pw').value;
    const confirmPassword = document.getElementById('confirm-new-pw').value;

    if (newPassword !== confirmPassword) {
      setFeedback('settings-feedback', 'error', 'New passwords do not match.');
      return;
    }

    if (state.mode === 'live') {
      try {
        const res = await fetch('api/auth.php?action=change_password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ currentPassword, newPassword })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Could not update password');
        form.reset();
        setFeedback('settings-feedback', 'success', data.message);
      } catch (err) {
        setFeedback('settings-feedback', 'error', err.message);
      }
    } else {
      const currentDemoPw = localStorage.getItem(DEMO_PASSWORD_KEY) || 'EpicAdcraft@2026';
      if (currentPassword !== currentDemoPw) {
        setFeedback('settings-feedback', 'error', 'Current password is incorrect.');
        return;
      }
      localStorage.setItem(DEMO_PASSWORD_KEY, newPassword);
      form.reset();
      setFeedback('settings-feedback', 'success', 'Demo Mode: Password updated in your browser session.');
    }
  });
}

function setFeedback(id, type, message) {
  const el = document.getElementById(id);
  if (!el) return;
  el.className = `form-feedback ${type === 'success' ? 'is-success' : 'is-error'}`;
  el.textContent = message;
}

function clearFeedback(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.className = 'form-feedback';
  el.textContent = '';
}

function escapeAdminHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
