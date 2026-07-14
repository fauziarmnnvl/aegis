# Aegis

## Sistem Pakar Penilaian Risiko Bencana Alam Menggunakan Metode Fuzzy Tsukamoto

Aegis merupakan aplikasi web berbasis sistem pakar yang dirancang untuk membantu masyarakat memahami tingkat risiko bencana alam di wilayahnya melalui pendekatan **Knowledge-Based System** dan **Fuzzy Tsukamoto**. Sistem melakukan analisis berdasarkan wilayah yang dipilih pengguna serta jawaban terhadap serangkaian pertanyaan sederhana, kemudian menghasilkan tingkat risiko beserta rekomendasi mitigasi yang mudah dipahami.

Pengembangan Aegis dilakukan sebagai implementasi mata kuliah **Kecerdasan Buatan / Sistem Pakar**, dengan fokus pada penyajian hasil analisis yang informatif, transparan, dan mudah digunakan oleh masyarakat umum.

---

# Tujuan Proyek

- Membantu masyarakat mengetahui tingkat risiko bencana secara lebih mudah tanpa harus memahami istilah teknis kebencanaan.
- Mengimplementasikan metode Fuzzy Tsukamoto sebagai mesin inferensi untuk menghasilkan nilai risiko secara terukur.
- Menyajikan hasil analisis yang dilengkapi penjelasan, faktor-faktor yang memengaruhi risiko, serta rekomendasi mitigasi yang dipersonalisasi.
- Menyediakan dashboard admin untuk mengelola basis pengetahuan (Knowledge Base) dan data Regional Context.

---

# Permasalahan yang Diselesaikan

- Masyarakat umum belum memiliki alat sederhana untuk mengetahui tingkat risiko bencana di wilayahnya.
- Informasi resmi mengenai risiko bencana umumnya masih bersifat teknis dan kurang mudah dipahami oleh masyarakat awam.
- Penilaian risiko melibatkan banyak faktor yang sulit dihitung secara manual.
- Dibutuhkan sistem yang mampu memberikan rekomendasi mitigasi berdasarkan kondisi pengguna secara lebih personal.

---

# Target Pengguna

### Masyarakat Umum

- Melakukan penilaian risiko tanpa perlu membuat akun.
- Melihat hasil analisis risiko beserta rekomendasi mitigasi.
- Menyimpan riwayat hasil analisis secara lokal pada browser.
- Mengunduh laporan hasil analisis dalam format PDF.

### Administrator

- Login ke sistem.
- Mengelola Knowledge Base.
- Mengelola Regional Context.
- Mengelola data pertanyaan, aturan, dan mitigasi.
- Melihat riwayat assessment pengguna.

---

# Fitur Utama

## Public

- Landing Page informatif.
- Assessment risiko bencana tanpa login.
- Riwayat hasil analisis.
- Detail hasil analisis.
- Export hasil analisis ke PDF.

## Assessment

- Pemilihan Provinsi dan Kabupaten/Kota.
- Pemilihan jenis bencana.
- Assessment berbasis pertanyaan sederhana.
- Analisis menggunakan Fuzzy Tsukamoto.
- Hasil analisis lengkap dan mudah dipahami.

## Admin

- Dashboard.
- Knowledge Base.
- Regional Context.
- Assessment History.
- Users Management.
- Admin Profile.

---

# Jenis Bencana yang Didukung

Versi saat ini mendukung tiga jenis bencana untuk wilayah Pulau Sumatera.

- Gempa Bumi
- Banjir
- Tanah Longsor

---

# Tech Stack

## Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- React Router

## Backend

- FastAPI
- Python
- SQLAlchemy
- Pydantic

## Database

- SQLite

## AI Method

- Knowledge-Based System
- Fuzzy Tsukamoto

---

# Struktur Proyek

```text
Aegis/
│
├── backend/
├── frontend/
├── docs/
├── scripts/
├── .gitignore
├── LICENSE
└── README.md
```

---

# Instalasi

## Clone Repository

```bash
git clone https://github.com/fauziarmnnvl/aegis.git

cd aegis
```

## Backend

```bash
cd backend

cp .env.example .env

pip install -r requirements.txt

python seed.py

uvicorn main:app --reload
```

## Frontend

```bash
cd frontend

npm install

npm run dev
```

---

# Struktur Dokumentasi

```text
docs/
│
├── dataset/
├── references/
└── screenshots/
```

---

# Dataset

Dataset utama yang digunakan dalam sistem berada pada folder:

```text
docs/dataset/
```

Dataset terdiri dari:

- answer_options.csv
- mitigations.csv
- questions.csv
- regional_context_irbi.csv
- regions_final.csv
- risk_level_mapping.csv
- rules.csv

---

# Dokumentasi

| Folder | Deskripsi |
|---------|-----------|
| docs/dataset | Dataset dan basis pengetahuan sistem |
| docs/references | Referensi jurnal, buku, standar, dan regulasi |
| docs/screenshots | Screenshot aplikasi |

---

# Screenshot

Screenshot aplikasi akan ditambahkan secara bertahap.

Rencana screenshot:

- Landing Page
- Assessment Wizard
- Hasil Analisis
- Riwayat Assessment
- Dashboard Admin
- Knowledge Base
- Regional Context
- PDF Report

---

# Tim Pengembang

| Nama | NIM |
|------|------|
| Fauzi Arman Nauval | 2411082038 |
| Zahra' Cyurisma Hanena | 2411082041 |
| Chayo Qalbi Yuhak | 2411082033 |

---

# Disclaimer

Aegis merupakan sistem pendukung keputusan berbasis sistem pakar yang bertujuan membantu masyarakat memahami tingkat risiko bencana berdasarkan kondisi wilayah dan jawaban pengguna.

Hasil analisis **bukan** merupakan prediksi kejadian bencana maupun pengganti informasi resmi dari BMKG, BNPB, atau instansi pemerintah terkait.

---
