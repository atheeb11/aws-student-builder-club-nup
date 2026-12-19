<div align="center">

<img src="public/images/aws-sbc-logo.png" alt="AWS Student Builder Club — Nusa Putra University" width="120" />

# AWS Student Builder Club — Nusa Putra University

**Learn Cloud. Build Together. Shape the Future.**

Official community platform, **Super Admin Console**, and **Committee Member Workspace** for the **AWS Student Builder Club** at **Nusa Putra University**, Sukabumi, West Java, Indonesia.

[![Next.js](https://img.shields.io/badge/Next.js-16.5-000000?style=for-the-badge&logo=nextdotjs)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3-61DAFB?style=for-the-badge&logo=react&logoColor=000)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=fff)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=fff)](https://tailwindcss.com/)
[![Firebase](https://img.shields.io/badge/Firebase-13-FFCA28?style=for-the-badge&logo=firebase&logoColor=000)](https://firebase.google.com/)

</div>

---

## Overview

This repository powers the complete digital ecosystem of the **AWS Student Builder Club at Nusa Putra University**:

1. **Public Community Website (`/`)** — Bilingual (**English** & **Bahasa Indonesia**) AWS-inspired web platform featuring an interactive Three.js 3D cloud hero, programs, events, student project showcase, official 15-member leadership & division roster, AWS learning resource hub, QR-enabled membership registration, photo/video gallery, and FAQ.
2. **Shared Authentication Portal (`/login`)** — Role-based login with `@nusaputra.ac.id` email verification, Google Sign-In, Two-Factor Authentication (MFA) for administrators, and strict session isolation.
3. **President Super Admin Console (`/admin`)** — Centralized AWS Management Console–inspired dashboard for **Mubarak Atheeb (President)** covering member & KTM verification, Google Apps Script registration sync, 15-officer account activation & granular RBAC permissions, Kanban/List/Calendar/Workload task management, centralized approval center, IDR financial management with segregation of duties, AWS Builder Kit inventory, documents, certificates, internal messaging, and audit logs.
4. **Committee Member Dashboard (`/committee`)** — Personalized, role-adapted workspace for all 15 committee officers with division task tracking, role-specific modules, proposal submissions, internal team channels, and a flip-animated **Digital Committee ID Card** with QR verification.

---

## Architecture & Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework** | Next.js 16 (App Router, Turbopack), React 19, TypeScript |
| **Styling & Motion** | Tailwind CSS v4, Framer Motion, Lucide Icons |
| **3D & Visualizations** | Three.js (3D Cloud Hero), Recharts (Analytics & Cash Flow), `qrcode.react` |
| **Backend & Security** | Firebase Authentication, Cloud Firestore, Firestore Security Rules, Zod, Next.js API Routes |
| **Registration Integration** | Google Apps Script & Google Sheets endpoint (`/api/registrations/sync`) |

---

## Official Committee Structure (15 Officers)

| ID | Name | Position | Team / Division | Access Level |
| :--- | :--- | :--- | :--- | :--- |
| `AWS-NPU-EXE-001` | **Mubarak Atheeb** | President | Executive Committee | Super Administrator |
| `AWS-NPU-EXE-002` | **Uhail Ahamed** | Vice President | Executive Committee | Executive Management |
| `AWS-NPU-EXE-003` | **Maneesha Kalpani** | Secretary | Executive Committee | Administration & Documentation |
| `AWS-NPU-EXE-004` | **Israt Jahan Esha** | Treasurer | Executive Committee | Financial Management |
| `AWS-NPU-PI-001` | **Misfar Mohammed** | Project & Innovation Team | Project & Innovation | Project & Innovation |
| `AWS-NPU-PI-002` | **Mughitsah Rimaya Al Mawla** | Project & Innovation Team | Project & Innovation | Project & Innovation |
| `AWS-NPU-TL-001` | **Syifa Nurul Fadilah** | Technical & Learning Team | Technical & Learning | Technical & Learning |
| `AWS-NPU-TL-002` | **Asma Gulab** | Technical & Learning Team | Technical & Learning | Technical & Learning |
| `AWS-NPU-TL-003` | **Bertania Yorena br Ginting** | Technical & Learning Team | Technical & Learning | Technical & Learning |
| `AWS-NPU-TL-004` | **Muhammad Nizar Wirapradana** | Technical & Learning Team | Technical & Learning | Technical & Learning |
| `AWS-NPU-MC-001` | **Abdullah Ahnaan** | Membership & Community Team | Membership & Community | Membership & Community |
| `AWS-NPU-MC-002` | **Mohammed Afran** | Membership & Community Team | Membership & Community | Membership & Community |
| `AWS-NPU-EW-001` | **Ahmed Noufal** | Events & Workshop Team | Events & Workshop | Events & Workshop |
| `AWS-NPU-PR-001` | **Manahil Arsad** | Public Relation & Communication Team | Public Relations | Public Relations & Communication |
| `AWS-NPU-MD-001` | **Fathima Nusra** | Media Team | Media | Media & Creative |

---

## Project Structure

```text
├── public/
│   └── images/
│       ├── aws-sbc-logo.png        # Official AWS Student Builder Club logo
│       ├── nusa-putra-logo.jpg     # Nusa Putra University logo
│       ├── team/                   # Original 15 committee posters (1.jpg–15.jpg)
│       └── portraits/              # Extracted officer portraits (1.jpg–15.jpg)
├── src/
│   ├── app/
│   │   ├── page.tsx                # Public bilingual website
│   │   ├── login/page.tsx          # Shared RBAC login & MFA portal
│   │   ├── admin/page.tsx          # President Super Admin Console
│   │   ├── committee/page.tsx      # Role-based Committee Member Dashboard
│   │   └── api/registrations/sync/ # Google Apps Script / Sheets sync route
│   ├── components/
│   │   ├── Navbar.tsx, HeroCloudCanvas.tsx, ... # Public website sections
│   │   └── dashboard/              # DashboardShell, MemberManagement, TaskWorkspace,
│   │                               # FinanceWorkspace, CommunicationHub, DigitalIdCard
│   ├── context/                    # LanguageContext, ClubDataContext, EnterpriseContext
│   ├── data/                       # seed.ts, committeeSeed.ts, translations.ts
│   ├── lib/                        # firebase.ts, constants.ts
│   └── types/                      # club.ts, enterprise.ts
├── firestore.rules                 # Role-based Cloud Firestore security rules
└── .env.example                    # Environment variable template
```

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and add your Firebase project credentials:

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
NEXT_PUBLIC_ADMIN_EMAILS=
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the public website, or [http://localhost:3000/login](http://localhost:3000/login) for the Committee & Admin Portal.

### 4. Production Build & Lint

```bash
npm run lint
npm run build
```

---

## Security & Access Control

- **Strict Role-Based Access Control (RBAC):** Only the **President (`super_admin`)** can access `/admin` and inspect all committee dashboards. Every other committee member is restricted strictly to their own personalized `/committee` workspace.
- **Public Member Isolation:** Public club registration does **not** grant dashboard access. Only accounts explicitly activated by the President with an `@nusaputra.ac.id` email may sign in.
- **Firestore Rules:** [firestore.rules](firestore.rules) enforces `@nusaputra.ac.id` authentication and role checks on the server side.

---

<div align="center">

**© 2026 AWS Student Builder Club, Nusa Putra University. All rights reserved.**  
*A student-led cloud computing & AI community in Sukabumi, West Java, Indonesia.*

</div>
