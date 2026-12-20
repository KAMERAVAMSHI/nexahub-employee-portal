# NexaHub — Employee Portal

A modern PeopleOS Employee Portal built with **React 18**, **TypeScript**, **Tailwind CSS**, and **Vite**, featuring a bento-grid dashboard, real-time attendance tracking, interactive leave calendar, visual payroll breakdown, team org chart, helpdesk ticketing, and global `⌘K` search.

## Live Demo

- **Live Application:** https://kameravamshi.github.io/nexahub-employee-portal/

## Core Modules

1. **Home Bento Dashboard** — Real-time IST shift timer (clock-in / clock-out), weekly attendance progress, PTO balance rings, masked payroll summary, team pulse, peer kudos & celebration wishes, and upcoming holidays.
2. **Timesheets & Attendance** — Weekly logs, shift hour calculations, and interactive status tracking.
3. **Leave Management** — Interactive monthly leave calendar (click any open weekday to prefill a PTO request), category balance rings, and request workflow.
4. **Payroll & Compensation** — Gross-to-Net SVG donut and breakdown bar, masked/unmasked toggle, and downloadable payslip statements.
5. **My Profile** — Personal details, skills, Databricks certifications, work location, emergency contacts, and accessible preference toggles.
6. **Team Directory & Org Chart** — Toggle between responsive Grid View and interactive Org Chart with one-click email copy.
7. **IT & HR Helpdesk** — Ticket submission, status filtering, and slide-over detail drawer.
8. **Company Policies** — Searchable policy library with full reader drawer.

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```
