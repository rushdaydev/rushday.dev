# Personal Web V2 — Rusydi Ahmad Azwari

Portfolio satu halaman untuk menampilkan kerja saya sebagai creative developer: web, motion, dan otomasi video.

## Jalankan lokal

```bash
npm ci
npm run dev
```

Buka `http://localhost:3000`.

## Perintah

- `npm run dev` — server pengembangan
- `npm run build` — build produksi
- `npm start` — jalankan build produksi
- `npm run lint` — pemeriksaan ESLint

## Teknologi

Next.js App Router, React, TypeScript, Tailwind CSS 4, GSAP + `@gsap/react`, Lenis, dan ScrollTrigger. Preferensi reduced-motion dan layout mobile menyederhanakan animasi.

## Struktur utama

- `src/app/page.tsx` – komposisi halaman
- `src/app/globals.css` — token visual dan layout responsif
- `src/components/` – header, hero, about, work, playground, capabilities, contact
- `src/lib/content.ts` — profil, project, dan skill content
- `public/media/` — foto dan showreel

Konten dan aset awal diambil dari portfolio v1. Sesuaikan deskripsi project, tahun, dan link sebelum mempublikasikan.
