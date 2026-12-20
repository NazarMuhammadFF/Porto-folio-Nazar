<!-- ruang-kanban:start -->
## Pelacakan Tugas Kanban & Memori Proyek — Portofolio (Ruang-informasi)
- **Area ID:** `6` · **File Cermin (Baca-Saja):** `.ruang/kanban.md` & `.ruang/notes.md`
- **Sumber kebenaran tunggal** adalah Kanban & Catatan **Ruang-informasi**. Jangan edit `.ruang/kanban.md` maupun `.ruang/notes.md` secara manual.
- **Sebelum mulai bekerja:** Baca `.ruang/kanban.md` + `.ruang/notes.md` (atau panggil `ruang-otomatisasi.get_kanban_board()` & `list_project_notes()`) untuk memahami konteks proyek, keputusan desain, & antrean tugas.
- **Format pembuatan tugas dari proyek (`create_productivity_task` / `sync_kanban_plan`):**
  - Terapkan **1 fitur/bug/milestone = 1 kartu** dengan langkah detail sebagai **subtasks** (2–8 subtugas agar bar baterai tampil akurat).
  - Sertakan `plan_key` stabil kebab-case (mis. `auth-login`) dan format `notes` kartu yang ringkas: **Konteks**, **Kriteria Selesai**, dan **File Terkait**.
- **Aturan otonomi seimbang:** Jika pengguna meminta eksplisit (*"buatkan task X"*, *"catat keputusan Y"*) atau sedang memperbarui progres kerja aktif, langsung eksekusi ke MCP. Jika berupa ide rencana baru atau temuan *follow-up* inisiatif agen, usulkan ringkas dulu di chat sebelum masuk Kanban.
- **Sinkronisasi rencana & proyek berjalan (idempoten):** Gunakan `ruang-otomatisasi.sync_kanban_plan(tasks=[...], preserve_progress=True)` untuk Bootstrap proyek (`done` + `in_progress` + `todo`), konversi rencana chat menjadi kartu, atau revisi delta (pakai `dry_run=True` bila ragu; hapus kartu hanya jika diminta eksplisit). Jika >4 kartu, pecah per **3–4 kartu per panggilan** dengan `notes` ringkas agar tidak melebihi batas payload.
- **Memori Hidup Proyek (Tab Catatan):** Gunakan `upsert_project_note(note_key=..., category=..., ...)` untuk menjaga catatan inti (`overview`, `decision`, `log`, `spec`) tanpa duplikat, dan pakai `append=True` saat menambah entri ke `session-log`.
- **Alur eksekusi tugas harian:** Klaim dengan `update_productivity_task(task_id=<id>, agent_name="<nama_agen>", agent_state="working")`, centang setiap subtugas saat selesai (`status="done"`), set `agent_state="needs_review"` / `"blocked"` bila menunggu tinjauan, dan pindahkan ke `status="done"` **hanya** setelah verifikasi/tes lulus.
<!-- ruang-kanban:end -->
