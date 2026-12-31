<div align="center">

# FoundIt

**A minimalist, mobile-responsive lost and found portal designed for college students.**

[![Platform](https://img.shields.io/badge/Platform-Web-0A6CFF?style=flat-square)](https://github.com/thefallenmaster/Foundit)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-8.3-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

<br />

<img src="docs/assets/preview.png" alt="FoundIt Preview" width="760" />

</div>

---

## Overview

**FoundIt** is a clean, mobile-first campus lost and found portal built for college students. It makes reporting misplaced items, browsing found belongings, and reconnecting owners with their items quick and frictionless.

---

## Features

| Area | Highlights |
| --- | --- |
| **Report Lost & Found** | Simple, fast submission flow for lost or discovered campus items. |
| **Mobile-Responsive Design** | Minimalist layout tailored for phones, tablets, and desktops. |
| **Clean Search & Browsing** | Quickly scan recent campus listings to locate missing belongings. |
| **Fast Static Build** | Optimized Vite + Tailwind CSS 4 bundle deployable on Vercel. |

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS 4, Lucide React
- **Backend / Tooling:** Express 4, dotenv, `tsx`, `esbuild`
- **Deployment:** Vercel (`vercel.json`)

---

## Project Structure

```text
Foundit/
├── index.html
├── metadata.json
├── package.json
├── vercel.json
├── vite.config.ts
├── public/
└── src/
```

---

## Build & Run

```bash
# Install dependencies
npm install

# Start development server (http://localhost:3000)
npm run dev

# Type-check and build for production
npm run lint
npm run build
```

---

## License

See repository license terms. Created by [@thefallenmaster](https://github.com/thefallenmaster).
