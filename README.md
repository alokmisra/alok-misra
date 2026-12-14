# Dr. Alok Misra - Academic Portfolio

A professional academic portfolio and evaluation portal built for Dr. Alok Misra, Professor of Computer Science. 

This platform serves as a comprehensive digital presence, showcasing research outputs, academic experience, and insights, while also providing a dedicated, streamlined portal for student project and patent submissions.

## Key Features

- **Academic Profile:** Detailed sections highlighting core research areas, professional experience, and educational background.
- **Publications & Insights:** A curated list of scholarly works and an academic blog for sharing research insights.
- **Evaluation Portal:** A secure, custom-built submission portal (powered by PatentIQ | DiaLabs) enabling students to submit projects and patent drafts for review.
- **Modern & Responsive:** A clean, accessible, and fully responsive user interface built with modern web technologies.

## Technology Stack

- **Framework:** [Next.js](https://nextjs.org/) (React)
- **Styling:** Custom CSS with a polished, minimalist design system
- **Backend/API:** Integrated with DiaLabs worker APIs for submission handling

## Admin Panel

A small password-protected panel lets the site owner update content without touching code:
**Publications**, **Guidance**, **Blog posts** and **Evaluation groups**.

- Editable content lives in `data/content/*.json` and `data/blogs/*.md`.
- Each save in production commits that file to GitHub, and Vercel redeploys (live in ~1–2 minutes). Every edit has a history and can be reverted from GitHub.
- Locally (no `GITHUB_TOKEN`), saves write straight to the files on disk.

### Local use

1. Copy `.env.example` to `.env.local` and set `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` (`openssl rand -hex 32`).
2. `npm run dev`, then open http://localhost:3000/admin.

### Production setup (Vercel)

1. **GitHub token:** signed in as the account that owns the deployed repo (`alokmisra`), go to GitHub → Settings → Developer settings → Fine-grained tokens → generate a token for **only `alokmisra/alok-misra`** with **Contents: Read and write**. (Fine-grained tokens can't be scoped to a repo you're only a collaborator on.)
2. **Vercel environment variables** (Production): `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, `NEXT_PUBLIC_SITE_URL`, `GITHUB_TOKEN`, `GITHUB_REPO=alokmisra/alok-misra`, `GITHUB_BRANCH=main`.
3. Redeploy. The panel is at `https://yourdomain.com/admin`.

Admin edits are committed to `alokmisra/alok-misra`, so sync your fork (`gh repo sync iteshxt/alok-misra`) before starting new code changes.

To change the password, update `ADMIN_PASSWORD` in Vercel and redeploy. To sign everyone out, change `ADMIN_SESSION_SECRET`.

---

Developed by [Itesh Tomar](https://github.com/iteshxt) • [iteshxt.me](https://iteshxt.me)