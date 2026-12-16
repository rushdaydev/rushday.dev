# Project Architecture & Stack Rules

## 1. Project Context & Tech Stack

- **Stage:** Existing MVP (Personal Web). Keep changes pragmatic and avoid premature abstraction.
- **Core Stack:** Next.js (App Router), TypeScript, Tailwind CSS.
- **Preferred Libraries (Not Yet Installed):**
  - **Validation:** Prefer **Zod** for runtime schema validation at system boundaries (Server Actions, API responses, env vars).
  - **Testing:** Prefer **Jest** for unit and integration testing.
  - _Note:_ Do not install these automatically; propose installation with confirmation when the first validation or test task requires them.
- **Data Layer (Current vs Planned):**
  - Currently uses hardcoded/static data.
  - Planned migration: **Supabase + Prisma** (database) and **Cloudflare R2** (media assets).
  - **Migration Readiness:** Isolate hardcoded data access behind clean data-fetching/repository functions in `src/lib/` or `src/services/` so swapping to Prisma/R2 later requires minimal refactoring in UI components.

## 2. Folder Structure (Standard Next.js)

Follow the standard Next.js App Router structure and `camelCase` file naming (except Next.js special files like `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `route.ts`):

- `src/app/` — Routes, layouts, pages, and Server Actions (`actions.ts` or colocated).
- `src/components/` — Reusable UI components.
- `src/lib/` — Utilities, data access helpers, validation schemas, and external clients (future Prisma/R2 clients).
- `src/types/` — Shared TypeScript `type` definitions (`*.types.ts`).
- `docs/` — Project documentation and feature specifications.

## 3. Next.js App Router & React Rules

- **Server-First:** Default to React Server Components (RSC). Add `"use client"` only at the lowest possible leaf component when interactivity or browser APIs are strictly required.
- **Mutations:** Always use **Next.js Server Actions** for data mutations. Return consistent `{ data, error }` objects and validate all inputs at the boundary.
- **Strict `useEffect` Policy:** Avoid `useEffect` for data fetching or derived state. Only use `useEffect` when synchronizing with an external system and **no other React/Next.js option exists**.
- **UI Components (Build vs Install):** Prefer writing clean, custom Tailwind CSS components first when the UI is straightforward. Only suggest external UI libraries (e.g., shadcn/ui, Radix) for complex accessible primitives (modals, comboboxes, date pickers)—and ask for confirmation with trade-offs before installing.
