# Personal Website

A personal CV / portfolio website, split across multiple pages. Currently a static
HTML/CSS/JS site; planned to grow into a full-stack app with a database-backed section
(e.g. a projects API or a contact form with persistence).

## Structure

```
index.html          Intro / home page
experience.html      Education + work, combined timeline
skills.html           Skills + certificates (rendered from JSON)
projects.html         Personal and family/friends projects (rendered from JSON)
travels.html          Natural wonders tracker: progress, status list, detail cards (rendered from JSON)
blog.html             Blog: post list + full text, all on one page (rendered from JSON)

css/style.css        Shared styling for every page
js/script.js          Shared interactivity: nav toggle, footer year (every page)
js/skills.js           Fetches data/skills.json + data/certificates.json, renders skills.html
js/projects.js          Fetches data/projects.json, renders projects.html
js/travels.js           Fetches data/wonders.json, renders travels.html (progress bar, status list, cards)
js/blog.js              Fetches data/posts.json, renders blog.html (newest first)

data/skills.json       { categories: [...] } — skill categories + skills
data/certificates.json { certificates: [...] } — name, issuer, date, credential link
data/projects.json     { projects: [...] } — title, description, image, tags, category, GitHub link
data/wonders.json      { lists: [...] } — 4 named wonder lists, each with its own colour + wonders[]
data/posts.json        { posts: [...] } — title, date, excerpt, body (blank line = new paragraph)

assets/               Images, downloadable CV PDF, etc.
assets/projects/       Project thumbnail images (referenced from data/projects.json)
assets/wonders/        Wonder photos (referenced from data/wonders.json)

admin/index.html      Decap CMS admin portal entry point (see "Admin portal" below)
admin/config.yml      Decap CMS configuration: collections, fields, Cloudinary media library
```

Each data file's top-level JSON is an **object with one named array**, not a bare array
(e.g. `{ "categories": [...] }`, not `[...]`) — this is required by Decap CMS's "file
collection" model, which edits a whole file as a set of named fields rather than a raw
list. Every `js/*.js` fetch script reads that named key (e.g. `data.categories`).

Every page shares the same header/nav and footer markup, copy-pasted into each `.html`
file — plain HTML has no built-in way to share an "include" across files. Each page sets
`class="active"` on its own nav link. If you add or rename a nav link, that change
currently has to be made by hand in all six `.html` files.

**Nav order is deliberate**: Intro → Blog → Travels → Projects → Experience → Skills.
The site's main purpose is letting friends see what you're up to (no social media), so
the personal/update content comes first; Experience/Skills (more résumé-flavored) comes
last as background info rather than the main act. The Intro page's **"What I'm up to"**
section (filled by `js/intro.js`) reinforces this — it surfaces your `currentStatus`
field, the latest blog post, and your World Wonders progress right under the hero,
before the static About text.

**Why the blog is JSON+JS instead of a static site generator:** a real blog (separate
URL per post, templates, markdown) usually calls for a tool like Eleventy/Astro/Hugo —
but that needs Node.js installed to build and test locally, which wasn't available in
the environment this was built in. `blog.html` follows the exact same pattern as
Skills/Projects/Travels instead: no new tooling, fully testable with the same
`python -m http.server` setup as everything else. The trade-off is every post lives on
one page (listed, then full text further down) rather than getting its own URL. If the
blog grows enough to want real per-post pages/SEO, that's the point to revisit a
generator — Node.js would need to be installed first.

## Running locally

No build step needed. Either open `index.html` directly in a browser, or serve it so
relative paths behave the same as in production:

```bash
# Python
python -m http.server 8000

# Node
npx serve .
```

Then visit `http://localhost:8000`.

## Admin portal (content editing)

`/admin` is a [Decap CMS](https://decapcms.org) instance — a free, open-source admin UI
that edits the files in this repo through a form-based interface instead of a code
editor, and commits the changes back to GitHub for you. It needs three services wired
together, none of which run in this repo — they're external accounts you set up once:

1. **Netlify** hosts the site and provides the login system (Netlify Identity) plus the
   bridge that lets the browser-based admin UI write to GitHub on your behalf (Git
   Gateway) without you ever handling a GitHub token yourself.
2. **Cloudinary** stores and serves the actual photos/videos at full quality, with
   automatic resizing/compression per device. The admin UI uploads directly to it.
3. **GitHub** (already set up) is where the content itself — the JSON files — actually
   lives and gets versioned, exactly like the rest of the site.

### One-time setup

1. **Deploy to Netlify**: sign in at [netlify.com](https://netlify.com), "Add new site" →
   "Import an existing project" → pick this GitHub repo. No build command needed, publish
   directory is the repo root (`/`).
2. **Enable Identity**: in the Netlify site dashboard, go to *Site configuration → Identity*
   and enable it. Under *Registration*, set it to **Invite only** so no one but you can
   sign up as an admin.
3. **Enable Git Gateway**: still under Identity → *Services*, enable **Git Gateway**. This
   is what lets the admin UI commit content changes to this GitHub repo.
4. **Invite yourself**: Identity tab → *Invite users* → enter your own email, then accept
   the invite email and set a password.
5. **Create a Cloudinary account** at [cloudinary.com](https://cloudinary.com) (free tier
   is enough). From the dashboard, copy your **Cloud Name**, then create an **unsigned
   upload preset** (Settings → Upload → Upload presets → Add upload preset → Signing Mode:
   Unsigned) — Decap's Cloudinary integration needs this to upload without a backend.
6. **Fill in `admin/config.yml`**: replace `YOUR_CLOUDINARY_CLOUD_NAME` and
   `YOUR_CLOUDINARY_API_KEY` with your real values (found on the Cloudinary dashboard),
   commit, and push.
7. **Point your domain at Netlify** (optional, whenever you're ready): add it under
   *Domain management* in the Netlify dashboard, then update your registrar's DNS records
   to match what Netlify shows you.

Once deployed, visit `yoursite.com/admin` (or the `*.netlify.app` URL Netlify gives you)
and log in — you'll get a form-based editor per data file, with an image/video picker
backed by Cloudinary.

**This won't work locally.** Opening `admin/index.html` from `python -m http.server` or
`file://` will show a login screen that can't actually authenticate, because Git Gateway
only exists once Netlify Identity is deployed and configured. There's no way to preview
the admin UI itself before deploying — but the rest of the site (everything outside
`/admin`) works locally exactly as before.

## TODO before publishing

- Replace all `[bracketed placeholder]` text across the `.html` files with real content.
- Fill in `data/skills.json`, `data/certificates.json`, `data/projects.json`,
  `data/wonders.json`, and `data/posts.json` with real entries.
- Add a real `assets/profile.jpg` (used in the Intro page hero) and real images to
  `assets/projects/` and `assets/wonders/`, updating the `image`/`images` fields in the
  matching JSON files — they currently point at placeholders that don't exist, so those
  images will show broken until then.
- Add a real `assets/cv.pdf` or remove the download link.
- Update the contact links in every page's footer (email, LinkedIn, GitHub).

## Security notes

- **No secrets in this repo.** Any future API keys, database credentials, or tokens go
  in a local `.env` file, which is git-ignored (see `.gitignore`). Only commit an
  `.env.example` with placeholder values, never real ones.
- **Static content, plus one managed write path.** The site itself has no server-side
  code or database. The one exception is `/admin`: once deployed, Netlify Identity +
  Git Gateway give it the ability to commit to this repo. Keep Identity registration set
  to **Invite only** — an open registration setting would let anyone who finds `/admin`
  create an account and edit the live site.
- **Cloudinary credentials in `admin/config.yml` are meant to be public.** The `cloud_name`
  and `api_key` there are client-side identifiers paired with an *unsigned* upload preset
  — they're designed to be visible in a browser, not secrets. Never put a Cloudinary API
  **secret** (as opposed to the API key) anywhere in this repo.
- **When a custom backend is added later:**
  - Never trust client input — validate and sanitize on the server.
  - Use parameterized queries / an ORM to avoid SQL injection.
  - Store credentials/secrets in environment variables or a secrets manager, never in code.
  - Serve everything over HTTPS.
  - Keep dependencies up to date (`npm audit` / `pip list --outdated`).
  - Rate-limit and validate any public form (e.g. contact form) to prevent abuse.
