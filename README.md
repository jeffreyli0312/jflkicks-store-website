# 👟 JFL Kicks Store

A modern sneaker & apparel e-commerce website built with **Next.js** and powered by **Sanity CMS** for dynamic product management.

Designed for performance, scalability, and real-time content updates.

## Facebook Marketplace ratings

1. [Connect Facebook to Lobstr](https://docs.lobstr.io/accounts) and confirm your seller ID or Marketplace profile URL in the [ratings API explorer](https://docs.lobstr.io/operations/facebook_marketplace/reviews/list).
2. Add the following server-side environment variables in Vercel under **Production**. For local testing, use `.env.local` instead.

   | Variable | Value |
   | --- | --- |
   | `FACEBOOK_MARKETPLACE_SELLER` | Your actual Marketplace seller ID or profile URL |
   | `LOBSTR_API_KEY` | Your Lobstr API key |
   | `SANITY_API_WRITE_TOKEN` | A Sanity token with write access to the site's dataset |
   | `CRON_SECRET` | A random secret of at least 32 characters |

3. Deploy to production. Vercel calls `/api/marketplace-reviews/sync` on Mondays at 14:00 UTC. Each sync uses up to two Lobstr credits to fetch one page of up to eight dated ratings and Facebook's overall seller rating. It saves both to Sanity for the About page.

To populate the section right away, run this once in PowerShell with `CRON_SECRET` set in the current shell. Use `http://localhost:3000` while running `npm run dev` to test locally. A local sync writes to the dataset configured in `.env.local`.

```powershell
Invoke-RestMethod -Uri 'https://jflkicks-store.vercel.app/api/marketplace-reviews/sync' `
  -Headers @{ Authorization = "Bearer $env:CRON_SECRET" }
```

---

## 🌐 Live Demo

👉 https://jflkicks-store.vercel.app/

---

## 🚀 Features

- 🛍 Dynamic product listings  
- 📦 CMS-managed inventory using Sanity  
- 🧭 Category browsing & filtering  
- 🔎 Individual product pages  
- 🖼 Optimized image delivery via CDN  
- 📱 Fully responsive design  
- ⚡ Fast performance with Next.js App Router  

---

## 🧰 Tech Stack

### Frontend
- Next.js (App Router)
- React + TypeScript
- Tailwind CSS
- styled-components
- Lucide React

### CMS & Data
- Sanity CMS
- next-sanity
- @sanity/image-url

### Tooling
- ESLint
- PostCSS
- TailwindCSS

---
