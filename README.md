# Epic Adcraft — Official Website & Blog CMS

Modern, high-craft **HTML5 + CSS3 + Vanilla JavaScript** agency website for **Epic Adcraft** (`https://epicadcraft.com/`), paired with a lightweight **PHP 8.5** Blog Admin Dashboard (`admin.html`).

## Structure
- `index.html` — Homepage (Hero, About Us, 10 Services + Detail Modal, Expert Team, Why Choose Us + Stats, 5 Client Reviews, CTA, Dynamic Latest Blogs)
- `blog.html` & `blog-post.html` — Dynamic Blog Index & Article Reader
- `contact-us.html` — Contact details (`Kakkanad, Kochi`, `+91 8281-81-4956`, `hr@epicadcraft.com`), Service Pre-Selection & Direct Email Form
- `admin.html` — Blog Admin Dashboard (Login, Forgot Password, Change Password, Create/Edit/Publish/Delete Articles, Image Upload, Live Preview)
- `api/` — Hostinger PHP 8.5 backend (`auth.php`, `posts.php`, `upload.php`, `config.php`)
- `data/` — JSON data store (`posts.json`, `auth.json`)
- `assets/` — Locally mirrored brand logos, team/client portraits, icons, and article media

## 1. Vercel Staging Preview (Static)
1. Push this repository to GitHub (`epicadcraft-cloud/epicadcraftpre_2`).
2. Import the repository in **Vercel** with **Framework Preset: Other** and **Root Directory: `.`** (no build command needed).
3. All pages run live; `admin.html` runs in **Demo Preview Mode** using browser storage (since Vercel static hosting does not run PHP).

## 2. Hostinger Production Deployment (PHP 8.5 Live)
1. Upload all files from this project directly into Hostinger **File Manager → `public_html`**.
2. Ensure `data/` and `assets/uploads/` are writable (`755` permissions).
3. Visit `https://epicadcraft.com/admin.html` and sign in with initial credentials:
   - **Username:** `admin` (or `hr@epicadcraft.com`)
   - **Initial Password:** `EpicAdcraft@2026`
4. **Important:** Open **Account & Password** inside `admin.html` immediately after your first login and change the password.
5. Submit one test inquiry on `contact-us.html` and click the one-time **FormSubmit** activation link sent to `hr@epicadcraft.com` to enable direct inbox delivery.
