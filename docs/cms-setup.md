# Personal CMS Setup Guide (`cms.rushday.dev`)

Panduan konfigurasi satu kali untuk mengaktifkan CMS pribadi di subdomain `cms.rushday.dev` menggunakan **Supabase (PostgreSQL + Auth + RLS)** dan **Cloudflare Zero Trust Access**.

---

## 1. Setup Supabase Project & Database

1. Buat project baru di [Supabase](https://supabase.com) (atau gunakan project existing).
2. Buka **Authentication → Sign In / Providers → Email**:
   - Aktifkan **Email** provider.
   - **Matikan** opsi **Allow new users to sign up** agar tidak ada pendaftaran publik.
3. Buka **Authentication → Users → Add user → Create new user**:
   - Buat 1 akun owner dengan email & password kuat (aktifkan auto-confirm email).
   - Salin **User UID** (UUID) milik akun tersebut.
4. Buka **SQL Editor**, tempel dan jalankan seluruh isi file `supabase/schema.sql`.
5. Daftarkan UUID owner ke tabel `cms_owners` agar kebijakan RLS mengizinkan akses baca draft dan tulis:

```sql
insert into public.cms_owners (user_id)
values ('PASTE-YOUR-SUPABASE-AUTH-USER-UUID-HERE')
on conflict (user_id) do nothing;
```

---

## 2. Konfigurasi Environment Variables

Salin `.env.example` ke `.env.local` (untuk lokal) dan tambahkan variabel yang sama di dashboard deployment Anda (Vercel/hosting):

```env
NEXT_PUBLIC_SITE_URL=https://rushday.dev
NEXT_PUBLIC_ASSET_BASE_URL=https://assets.rushday.dev

NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<supabase-anon-key>

# Server-only (jangan gunakan prefix NEXT_PUBLIC_)
CMS_HOST=cms.rushday.dev
CMS_OWNER_USER_ID=<supabase-auth-user-uuid>

# Opsional — aktifkan setelah Cloudflare Access dikonfigurasi
CF_ACCESS_TEAM_DOMAIN=<team-name>.cloudflareaccess.com
CF_ACCESS_AUD=<cloudflare-access-application-aud-tag>
```

---

## 3. Setup Subdomain `cms.rushday.dev` + Cloudflare Zero Trust Access

1. **Hosting / Deployment**: Tambahkan domain `cms.rushday.dev` ke project deployment yang sama dengan `rushday.dev`.
2. **Cloudflare DNS**: Arahkan CNAME/A record `cms.rushday.dev` ke deployment Anda dengan **Proxy status = Proxied (Orange Cloud)**.
3. **Cloudflare Zero Trust → Access → Applications → Add an application → Self-hosted**:
   - Application domain: `cms.rushday.dev`
   - Policy: **Allow** → Include → **Emails** = email pribadi Anda (atau GitHub/Passkey).
   - Salin **Application Audience (AUD) Tag** dan **Team Domain** (`<team>.cloudflareaccess.com`), lalu simpan ke env `CF_ACCESS_AUD` dan `CF_ACCESS_TEAM_DOMAIN`.

Hasilnya:
- Membuka `https://rushday.dev/cms` atau `https://rushday.dev/cms/login` langsung mengembalikan **404 Not Found**.
- Membuka `https://cms.rushday.dev` dihadang **Cloudflare Access** terlebih dahulu, lalu menampilkan layar login **Supabase Email & Password** khusus untuk akun `CMS_OWNER_USER_ID`.

---

## 4. Pengujian di Localhost

Pada mode development (`NODE_ENV !== "production"`), host `cms.localhost` otomatis diizinkan mengakses CMS:

- Website publik: `http://localhost:3000` (akses ke `http://localhost:3000/cms` tetap mengembalikan **404**).
- CMS studio lokal: `http://cms.localhost:3000` (Chromium/Firefox modern otomatis meresolve `*.localhost` ke `127.0.0.1` tanpa edit `/etc/hosts`).
