# MyMoney — Personal Finance & Expense Tracker (PWA)

An installable, offline-first personal finance tracker built with **React, Vite, Tailwind CSS, Recharts, jsPDF, html2canvas, and vite-plugin-pwa**. All data is stored locally in your browser (`localStorage` + `navigator.storage.persist()`), with zero accounts or backend servers.

## Features

- **Installable PWA & Offline Support**: Works offline after the first load, includes an **Install app** button when supported, and prompts when a new version is deployed.
- **Data Safety & First-Run Setup**: Welcome setup for name, currency (default `₹`), and opening balance; `"Last backup"` tracker with a 30-day gentle reminder; validated JSON export/import with overwrite confirmation; and double-confirmed **Reset all data** in Settings.
- **Dashboard 1 (Tracker)**: Live pastel stat cards, Add/Edit/Delete expenses with custom categories, category-chip filters, Recharts Donut & Daily Trend Bar charts, Category Breakdown, Income management, and a Savings summary card.
- **Savings Page**: Dedicated transfers ledger (`Add to Savings` / `Withdraw from Savings`) with balance validation and running savings balance.
- **Dashboard 2 (Report Generator & PDF Export)**: Individual expense exclusions, section toggles, live preview, and crisp PDF export.

## Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run unit tests
npm test

# Build for production (outputs to dist/)
npm run build

# Preview production build (required to test Service Worker / PWA locally)
npm run preview
```

## Deploying to Free Static Hosts

### 1. Vercel
1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the project in [Vercel](https://vercel.com/new).
3. Framework Preset: **Vite** (`npm run build`, output directory `dist`).
4. `vercel.json` is already included for SPA fallback routing.

### 2. Netlify
1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the site in [Netlify](https://app.netlify.com/).
3. Build command: `npm run build`, Publish directory: `dist`.
4. `netlify.toml` and `public/_redirects` are already included for SPA fallback routing.

### 3. GitHub Pages
1. Push this repository to GitHub (with default branch `main`).
2. In your repository **Settings → Pages**, set **Source** to **GitHub Actions**.
3. The included workflow (`.github/workflows/deploy.yml`) automatically builds with `VITE_BASE_PATH=/<repo-name>/` and deploys `dist/` to GitHub Pages.
