import csv
import os

questions_data = {
    # GEMPA
    "GH01": {
        "indicator_name": "Frekuensi Gempa Bumi",
        "short_positive": "Wilayah ini jarang mengalami gempa bumi.",
        "short_negative": "Wilayah ini sering mengalami gempa bumi.",
        "recommendation": "Pastikan struktur bangunan dirancang tahan gempa.",
        "maintain_suggestion": "Tetap waspada terhadap potensi gempa di masa mendatang.",
        "priority_level": "Tinggi"
    },
    "GH02": {
        "indicator_name": "Intensitas Guncangan",
        "short_positive": "Intensitas guncangan gempa umumnya lemah.",
        "short_negative": "Intensitas guncangan gempa yang dirasakan seringkali sangat kuat.",
        "recommendation": "Lakukan pengecekan ketahanan struktur bangunan tempat tinggal.",
        "maintain_suggestion": "Pertahankan kualitas konstruksi dan jauhi area rawan saat terjadi guncangan.",
        "priority_level": "Sangat Tinggi"
    },
    "GH03": {
        "indicator_name": "Status Kerawanan Wilayah",
        "short_positive": "Wilayah tidak termasuk dalam zona rawan gempa.",
        "short_negative": "Wilayah ini ditetapkan sebagai daerah rawan gempa oleh pemerintah.",
        "recommendation": "Selalu perbarui informasi mitigasi dari pemerintah setempat.",
        "maintain_suggestion": "Ikuti arahan zonasi dari pemerintah daerah.",
        "priority_level": "Sedang"
    },
    "GH04": {
        "indicator_name": "Riwayat Kerusakan",
        "short_positive": "Tidak ada riwayat kerusakan signifikan akibat gempa.",
        "short_negative": "Gempa pernah menyebabkan kerusakan berat di wilayah ini.",
        "recommendation": "Lakukan perbaikan bangunan mengikuti standar tahan gempa.",
        "maintain_suggestion": "Jaga kondisi bangunan agar selalu kokoh.",
        "priority_level": "Sangat Tinggi"
    },
    "GV01": {
        "indicator_name": "Kondisi Bangunan",
        "short_positive": "Sebagian besar bangunan dirancang tahan gempa.",
        "short_negative": "Kondisi bangunan di sekitar rentan terhadap guncangan gempa.",
        "recommendation": "Renovasi dan perkuat struktur utama bangunan rumah.",
        "maintain_suggestion": "Terus pelihara struktur bangunan agar tetap prima.",
        "priority_level": "Tinggi"
    },
    "GV02": {
        "indicator_name": "Kepadatan Kelompok Rentan",
        "short_positive": "Jumlah kelompok rentan di lingkungan tergolong rendah.",
        "short_negative": "Terdapat banyak kelompok rentan yang membutuhkan bantuan ekstra saat evakuasi.",
        "recommendation": "Siapkan rencana evakuasi khusus untuk kelompok rentan di keluarga/lingkungan.",
        "maintain_suggestion": "Tetap pantau kondisi dan berikan edukasi pada kelompok rentan.",
        "priority_level": "Tinggi"
    },
    "GC01": {
        "indicator_name": "Pengetahuan Mitigasi",
        "short_positive": "Tingkat pemahaman masyarakat terhadap tindakan saat gempa sangat baik.",
        "short_negative": "Pengetahuan mengenai langkah keselamatan saat gempa masih kurang.",
        "recommendation": "Ikuti sosialisasi dan simulasi tanggap darurat gempa.",
        "maintain_suggestion": "Bagikan pengetahuan mitigasi kepada keluarga dan tetangga.",
        "priority_level": "Tinggi"
    },
    "GC02": {
        "indicator_name": "Fasilitas Evakuasi",
        "short_positive": "Jalur evakuasi dan titik kumpul tersedia dan mudah diakses.",
        "short_negative": "Tidak terdapat jalur evakuasi atau titik kumpul yang jelas di lingkungan.",
        "recommendation": "Sepakati titik kumpul bersama warga lingkungan sekitar.",
        "maintain_suggestion": "Pastikan rambu jalur evakuasi selalu terlihat jelas.",
        "priority_level": "Sedang"
    },

    # BANJIR
    "BH01": {
        "indicator_name": "Frekuensi Banjir",
        "short_positive": "Wilayah ini jarang mengalami banjir.",
        "short_negative": "Wilayah ini sering dilanda banjir.",
        "recommendation": "Tinggikan posisi barang berharga dan instalasi listrik.",
        "maintain_suggestion": "Jaga kelancaran drainase di sekitar tempat tinggal.",
        "priority_level": "Tinggi"
    },
    "BH02": {
        "indicator_name": "Ketinggian Genangan",
        "short_positive": "Genangan air umumnya rendah dan cepat surut.",
        "short_negative": "Banjir sering mencapai ketinggian yang membahayakan rumah.",
        "recommendation": "Siapkan pelindung kedap air di area pintu masuk rumah.",
        "maintain_suggestion": "Tetap bersihkan saluran air sebelum musim hujan tiba.",
        "priority_level": "Sangat Tinggi"
    },
    "BH03": {
        "indicator_name": "Riwayat Banjir Besar",
        "short_positive": "Belum pernah terjadi banjir bandang atau banjir besar.",
        "short_negative": "Banjir besar yang merusak pernah terjadi di wilayah ini.",
        "recommendation": "Siapkan tas siaga bencana dan amankan dokumen penting.",
        "maintain_suggestion": "Selalu waspada terhadap peringatan dini curah hujan tinggi.",
        "priority_level": "Tinggi"
    },
    "BH04": {
        "indicator_name": "Durasi Genangan",
        "short_positive": "Banjir biasanya surut dalam waktu singkat.",
        "short_negative": "Genangan air cenderung bertahan lama (berhari-hari).",
        "recommendation": "Sediakan persediaan air bersih dan makanan darurat.",
        "maintain_suggestion": "Jaga kebersihan pasca banjir agar terhindar dari penyakit.",
        "priority_level": "Sedang"
    },
    "BV01": {
        "indicator_name": "Posisi Dataran",
        "short_positive": "Posisi rumah berada di dataran yang lebih tinggi.",
        "short_negative": "Posisi rumah berada di dataran rendah atau dekat sungai.",
        "recommendation": "Pertimbangkan modifikasi arsitektur seperti peninggian lantai.",
        "maintain_suggestion": "Jangan membuang sampah sembarangan ke sungai.",
        "priority_level": "Tinggi"
    },
    "BV02": {
        "indicator_name": "Sistem Drainase",
        "short_positive": "Sistem selokan dan drainase berfungsi dengan baik.",
        "short_negative": "Sistem pembuangan air/selokan sering tersumbat atau buruk.",
        "recommendation": "Galakkan kerja bakti membersihkan selokan di lingkungan.",
        "maintain_suggestion": "Rutin bersihkan saluran air dari tumpukan sampah.",
        "priority_level": "Sangat Tinggi"
    },
    "BC01": {
        "indicator_name": "Peringatan Dini",
        "short_positive": "Sistem peringatan dini banjir di lingkungan berjalan baik.",
        "short_negative": "Sistem peringatan dini (seperti sirine/toa masjid) tidak memadai.",
        "recommendation": "Aktifkan grup komunikasi RT/RW untuk informasi siaga banjir.",
        "maintain_suggestion": "Pastikan alat komunikasi selalu aktif saat hujan lebat.",
        "priority_level": "Sedang"
    },
    "BC02": {
        "indicator_name": "Kesiapan Komunitas",
        "short_positive": "Warga sangat proaktif dalam kegiatan pencegahan banjir.",
        "short_negative": "Kurangnya kepedulian bersama terhadap pencegahan banjir.",
        "recommendation": "Inisiasi program kebersihan lingkungan secara gotong royong.",
        "maintain_suggestion": "Pertahankan budaya kerja bakti rutin.",
        "priority_level": "Rendah"
    },

    # LONGSOR
    "LH01": {
        "indicator_name": "Riwayat Longsor",
        "short_positive": "Wilayah ini aman dari sejarah tanah longsor.",
        "short_negative": "Tanah longsor pernah terjadi di sekitar wilayah ini.",
        "recommendation": "Pantau pergerakan atau retakan tanah di sekitar tebing.",
        "maintain_suggestion": "Jaga keasrian area resapan air.",
        "priority_level": "Tinggi"
    },
    "LH02": {
        "indicator_name": "Tanda-Tanda Alam",
        "short_positive": "Tidak ditemukan tanda-tanda retakan pada tanah.",
        "short_negative": "Mulai muncul retakan tanah atau pohon miring di tebing terdekat.",
        "recommendation": "Segera laporkan indikasi pergerakan tanah ke aparat desa.",
        "maintain_suggestion": "Tetap amati kemiringan pohon dan tembok penahan.",
        "priority_level": "Sangat Tinggi"
    },
    "LH03": {
        "indicator_name": "Intensitas Hujan",
        "short_positive": "Curah hujan yang turun tidak sampai membahayakan kestabilan tanah.",
        "short_negative": "Hujan deras terus-menerus sering menyebabkan material tanah berjatuhan.",
        "recommendation": "Segera menyingkir dari area lereng saat hujan deras.",
        "maintain_suggestion": "Tetap waspada jika hujan berlangsung lebih dari 2 jam.",
        "priority_level": "Tinggi"
    },
    "LH04": {
        "indicator_name": "Kondisi Lereng",
        "short_positive": "Lereng tertutup vegetasi lebat sehingga stabil.",
        "short_negative": "Terdapat banyak lahan gundul pada lereng yang berpotensi longsor.",
        "recommendation": "Lakukan reboisasi atau penanaman pohon berakar dalam.",
        "maintain_suggestion": "Jangan tebang pohon di area kemiringan curam.",
        "priority_level": "Sangat Tinggi"
    },
    "LV01": {
        "indicator_name": "Jarak ke Tebing",
        "short_positive": "Jarak bangunan cukup jauh dan aman dari area tebing.",
        "short_negative": "Posisi bangunan terlalu dekat dengan lereng atau tebing curam.",
        "recommendation": "Pertimbangkan membangun dinding penahan tanah (retaining wall).",
        "maintain_suggestion": "Hindari membangun struktur baru di bibir tebing.",
        "priority_level": "Tinggi"
    },
    "LV02": {
        "indicator_name": "Konstruksi Rumah",
        "short_positive": "Fondasi bangunan sangat kokoh untuk menahan beban.",
        "short_negative": "Fondasi bangunan lemah dan mudah rusak bila terkena material.",
        "recommendation": "Perkuat struktur bawah bangunan agar tidak mudah amblas.",
        "maintain_suggestion": "Periksa retakan pada fondasi secara periodik.",
        "priority_level": "Sedang"
    },
    "LC01": {
        "indicator_name": "Pemahaman Penyelamatan",
        "short_positive": "Warga memahami tindakan penyelamatan saat terjadi pergerakan tanah.",
        "short_negative": "Kurangnya edukasi warga tentang tindakan saat longsor.",
        "recommendation": "Pelajari arah evakuasi menjauhi lereng.",
        "maintain_suggestion": "Ajarkan cara cepat evakuasi kepada anggota keluarga.",
        "priority_level": "Tinggi"
    },
    "LC02": {
        "indicator_name": "Mitigasi Struktural",
        "short_positive": "Infrastruktur penahan tanah dan drainase berfungsi maksimal.",
        "short_negative": "Minimnya infrastruktur penahan lereng di lingkungan.",
        "recommendation": "Ajukan perbaikan turap atau drainase lereng ke pemerintah daerah.",
        "maintain_suggestion": "Jaga fungsi saluran pembuangan air di sekitar lereng.",
        "priority_level": "Sedang"
    },
}

path = 'docs/dataset/questions.csv'
if not os.path.exists(path):
    print('File not found')
else:
    with open(path, 'r', encoding='utf-8-sig') as f:
        reader = list(csv.DictReader(f))
        
    fieldnames = list(reader[0].keys()) + [
        "indicator_name", "short_positive", "short_negative", 
        "recommendation", "maintain_suggestion", "priority_level"
    ]
    
    for row in reader:
        code = row['question_code']
        data = questions_data.get(code, {})
        for k in ["indicator_name", "short_positive", "short_negative", "recommendation", "maintain_suggestion", "priority_level"]:
            row[k] = data.get(k, "")
            
    with open(path, 'w', encoding='utf-8', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(reader)
    print("questions.csv updated")
