# BloodLink — Blood Donation Platform (Frontend)

A modern, responsive blood donation web application built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and **Shadcn UI** (Assignment-10).

## Purpose
BloodLink connects verified blood donors with patients and hospitals across all 64 districts of Bangladesh. Users can register as donors, search active donors by blood group and location (with PDF export), create and manage blood donation requests, coordinate via role-based dashboards (Donor, Volunteer, Admin), contribute community funding through SSLCommerz, and get instant blood donation guidance from an AI assistant.

## Live URL
- **Frontend Live URL:** `https://your-frontend-deployment-url.vercel.app` *(update after deployment)*
- **Backend API URL:** `https://your-backend-deployment-url.vercel.app` *(update after deployment)*

## Key Features
- **Public Experience:** Eduvia-inspired clean landing page (Soft Rose-Red + Logical Semantic Green), Public Pending Blood Donation Requests (`/donation-requests`), Public Donor Search (`/search`) with empty initial state & PDF export, and connected Contact Us section.
- **Authentication & Reload-Safe Guards:** Registration with imgBB avatar upload and 64-district Bangladesh Upazila selector, Login with redirect preservation, and `<Suspense>`-backed `PrivateRoute` so reloading any private route never falsely redirects to `/login`.
- **Responsive Dashboard (No Top Navbar):** Role-based sidebar navigation with mobile drawer:
  - **Donor:** Dashboard Home (up to 3 recent requests + delete modal), My Profile (Edit/Save toggle, read-only email), Create Donation Request (blocked-user guard), My Donation Requests (status filter + pagination), Edit Request.
  - **Volunteer:** Dashboard Home (3 Stat Cards + Recharts Daily/Weekly/Monthly charts), All Blood Donation Requests (filter + status update ONLY).
  - **Admin:** Dashboard Home (Stats & Charts), All Users Management (status filter, pagination, 3-dot action menu for Block/Unblock, Make Volunteer, Make Admin), All Blood Donation Requests (full CRUD + status controls).
- **Donation Confirmation Flow:** Private Donation Request Details (`/donation-requests/[id]`) with Confirm Donate modal transitioning status from `pending` → `inprogress`.
- **SSLCommerz Community Funding:** Private `/funding` page with contribution history, total funding card, Give Fund modal, and `/funding/success` & `/funding/fail` result pages.
- **Floating AI Blood Donation Chatbot:** Available across all pages with quick prompts and healthcare consultation disclaimer.

## NPM Packages Used
- `next` (`16.5.3`) & `react` (`19.3.1`) — App Router, Cache Components, Turbopack
- `tailwindcss` (`4.3.3`), `shadcn` (`base-nova`), `@base-ui/react`, `lucide-react` — Styling & UI primitives
- `recharts` — Admin & Volunteer daily/weekly/monthly analytics bar charts
- `framer-motion` — Subtle dashboard entrance transitions
- `typescript` (`^5`) & `eslint` (`^10`) — Type safety and linting

## Environment Variables (`frontend/.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_IMGBB_API_KEY=your_imgbb_api_key
```

## Scripts
```bash
npm run dev    # Start Next.js development server (http://localhost:3000)
npm run lint   # Run ESLint
npm run build  # Build production bundle
npm run start  # Start production server
```
