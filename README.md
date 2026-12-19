# Task Manager Full-Stack

Aplikasi task manager React + Express dengan autentikasi JWT, PostgreSQL, dan fitur AI untuk menyarankan prioritas.

## Menjalankan lokal

1. Salin `.env.example` menjadi `.env`, lalu isi nilai rahasia.
2. Untuk mode cepat tanpa database, hapus `DATABASE_URL` dan jalankan backend.
3. Jalankan backend:
   ```powershell
   npm install
   npm run dev
   ```
4. Jalankan frontend:
   ```powershell
   cd frontend
   npm install
   copy .env.example .env
   npm run dev
   ```

## Environment variable

| Nama | Fungsi |
|---|---|
| `PORT` | Port backend |
| `JWT_SECRET` | Secret penandatanganan JWT |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | Kredensial login demo |
| `DATABASE_URL` | Connection string PostgreSQL production |
| `DB_SSL` | Aktifkan/nonaktifkan SSL database |
| `CORS_ORIGIN` | Daftar origin frontend yang dipisah koma |
| `AI_API_URL` / `AI_API_KEY` / `AI_MODEL` | Konfigurasi penyedia AI |
| `VITE_API_URL` | URL backend dari frontend |

## Deployment

### Vercel multi-service project

The root [vercel.json](vercel.json) defines `week13-task-api` (Express, repository root) and `week13-task-ui` (Vite, `frontend/`). Import the repository root as one Vercel project; do not set the project root to `frontend`.

- Public route `/api/*` goes to the Express API; all other paths go to the Vite frontend.
- The frontend uses `/api` in production and `http://localhost:3000` for local development. The Express API serves routes both at `/...` and `/api/...`.
- No service binding is configured: the browser calls the API through the public same-origin `/api/*` rewrite, not through a server-side service call. The API calls Groq and PostgreSQL, which are external providers, not Vercel services.
- Configure `JWT_SECRET`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `DATABASE_URL`, `DB_SSL`, `AI_API_URL`, `AI_API_KEY`, and `AI_MODEL` in Vercel Project Environment Variables. `CORS_ORIGIN` is optional; if set, use Vercel deployment/custom-domain origins, not `http://localhost:5173`.
- The API runs [migrations/001_create_tasks.sql](migrations/001_create_tasks.sql) during startup. Set the same production variables for the Vercel environments you intend to deploy.

### Backend and frontend (Render)

1. Push perubahan ke GitHub, lalu di Render pilih **New + → Blueprint** dan pilih repositori ini.
2. Blueprint membuat backend Web Service `week13-task-api` dan frontend Static Site `week13-task-ui`.
3. Isi `DATABASE_URL` dari PostgreSQL terkelola, `ADMIN_PASSWORD`, `AI_API_KEY`, `CORS_ORIGIN`, serta `VITE_API_URL` saat diminta. Jangan gunakan lagi kredensial yang pernah terekspos.
4. `VITE_API_URL` harus berupa URL backend HTTPS, misalnya `https://week13-task-api.onrender.com`; pastikan URL aktual di dashboard.
5. Setelah kedua service dibuat, salin URL frontend dan perbarui `CORS_ORIGIN` di backend dengan URL tersebut persis, tanpa trailing slash. Simpan perubahan dan deploy ulang backend.
6. Backend memakai build `npm install`, start `npm start`, dan health check `/health`. Frontend dibangun dari folder `frontend` dan dipublikasikan dari `frontend/dist`.

`server.ts` menjalankan [migrasi tasks](migrations/001_create_tasks.sql) sebelum membuka port. Pada production, migration dijalankan saat proses service hidup; jangan melakukan perubahan schema manual tanpa migration yang ter-version.

Catatan keamanan: `.env` sudah masuk `.gitignore`. Jika API key pernah termuat di Git, cabut/rotate key dari penyedia karena riwayat Git dapat tetap menyimpan secret meskipun file dihapus.
