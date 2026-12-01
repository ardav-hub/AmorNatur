/* AmorNatur - script.js */
document.documentElement.classList.add("js");

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const kurangGerak = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const acak = (a) => [...a].sort(() => Math.random() - 0.5);

/* ===== MENU HAMBURGER (HP) ===== */
const tombolMenu = $(".tombol-menu");
const menu = $("#menu");
if (tombolMenu && menu) {
    const tutup = () => {
        menu.classList.remove("terbuka");
        tombolMenu.setAttribute("aria-expanded", "false");
    };
    tombolMenu.addEventListener("click", () => {
        const buka = menu.classList.toggle("terbuka");
        tombolMenu.setAttribute("aria-expanded", String(buka));
    });
    $$("a", menu).forEach((a) => a.addEventListener("click", tutup));
    document.addEventListener("keydown", (e) => e.key === "Escape" && tutup());
}

/* ===== GARIS PROGRES + TOMBOL KE ATAS ===== */
const garis = $(".progres");
const keAtas = $(".ke-atas");
function saatScroll() {
    const h = document.documentElement;
    const maks = h.scrollHeight - h.clientHeight;
    if (garis) garis.style.width = (maks > 0 ? (h.scrollTop / maks) * 100 : 0) + "%";
    if (keAtas) keAtas.classList.toggle("tampil", h.scrollTop > 600);
}
window.addEventListener("scroll", saatScroll, { passive: true });
saatScroll();
if (keAtas) keAtas.addEventListener("click", () => window.scrollTo({ top: 0 }));

/* ===== HALAMAN TERPISAH DALAM SATU FILE ===== */
const daftarHalaman = $$(".halaman");
if (daftarHalaman.length) {
    const judulAwal = document.title;
    const tautanMenu = menu ? $$("a", menu) : [];

    function tampilHalaman() {
        const id = decodeURIComponent(location.hash.slice(1));
        const target = id ? document.getElementById(id) : null;
        const halaman = (target && target.closest(".halaman")) || daftarHalaman[0];

        daftarHalaman.forEach((h) => h.classList.toggle("aktif", h === halaman));
        tautanMenu.forEach((t) =>
            t.getAttribute("href") === "#" + halaman.id
                ? t.setAttribute("aria-current", "page")
                : t.removeAttribute("aria-current")
        );
        document.title = halaman.dataset.judul || judulAwal;

        if (target && target !== halaman) target.scrollIntoView();
        else window.scrollTo({ top: 0, behavior: "instant" });
        saatScroll();
    }

    window.addEventListener("hashchange", tampilHalaman);
    /* Klik menu yang sedang aktif: kembali ke atas halaman */
    tautanMenu.forEach((t) =>
        t.addEventListener("click", () => {
            if (t.getAttribute("href") === location.hash) window.scrollTo({ top: 0 });
        })
    );
    tampilHalaman();
}

/* ===== KARTU BUKA-TUTUP: SATU TERBUKA DALAM SATU BAGIAN ===== */
$$(".sampah-card").forEach((kartu) => {
    kartu.addEventListener("toggle", () => {
        if (!kartu.open) return;
        $$(".sampah-card", kartu.parentElement).forEach((lain) => {
            if (lain !== kartu) lain.open = false;
        });
    });
});

/* ===== MUNCUL SAAT DI-SCROLL ===== */
const targetMuncul = $$(
    ".kartu, .laut-kartu, .langkah, .tong, .foto, .jalur li, .terurai li, .angka-kotak, " +
    ".fakta, .kuis, .tantangan, .daur-ulang, .larangan, .profil, .pengantar, .faq details, " +
    ".rumus > div, .chip, .dua-kolom > *"
);
const pengamat = new IntersectionObserver(
    (daftar) =>
        daftar.forEach((e) => {
            if (e.isIntersecting) {
                e.target.classList.add("tampil");
                pengamat.unobserve(e.target);
            }
        }),
    { threshold: 0.12 }
);
targetMuncul.forEach((el) => {
    el.classList.add("reveal");
    const urutan = [...el.parentElement.children].indexOf(el);
    el.style.setProperty("--i", Math.min(urutan, 6));
    pengamat.observe(el);
});

/* ===== ANGKA BERHITUNG ===== */
const pengamatAngka = new IntersectionObserver(
    (daftar) =>
        daftar.forEach((e) => {
            if (!e.isIntersecting) return;
            pengamatAngka.unobserve(e.target);
            const el = e.target;
            const akhir = Number(el.dataset.angka);
            if (kurangGerak) return (el.textContent = akhir);
            const mulai = performance.now();
            const langkah = (t) => {
                const p = Math.min((t - mulai) / 1200, 1);
                el.textContent = Math.round(akhir * (1 - Math.pow(1 - p, 3)));
                if (p < 1) requestAnimationFrame(langkah);
            };
            requestAnimationFrame(langkah);
        }),
    { threshold: 0.6 }
);
$$("[data-angka]").forEach((el) => {
    el.textContent = "0";
    pengamatAngka.observe(el);
});

/* ===== FAKTA ACAK ===== */
const kotakFakta = $(".fakta");
if (kotakFakta) {
    const fakta = [
        "Sisa sayuran dan daun kering bisa diolah menjadi kompos untuk menyuburkan tanah.",
        "Plastik membutuhkan waktu sangat lama, bisa ratusan tahun, untuk terurai.",
        "Kaca dan aluminium bisa didaur ulang berkali-kali.",
        "Baterai bekas mengandung logam berat yang dapat mencemari tanah dan air.",
        "Mematikan keran saat menyikat gigi membantu menghemat banyak air.",
        "Pohon menyerap karbon dioksida dan melepaskan oksigen lewat fotosintesis.",
        "Plastik di laut bisa pecah menjadi serpihan kecil yang disebut mikroplastik.",
    ];
    const teks = $(".fakta-teks", kotakFakta);
    let i = 0;
    $("button", kotakFakta).addEventListener("click", () => {
        i = (i + 1) % fakta.length;
        teks.classList.remove("ganti");
        void teks.offsetWidth;
        teks.textContent = fakta[i];
        teks.classList.add("ganti");
    });
}

/* ===== TANTANGAN 7 KEBIASAAN ===== */
const tantangan = $(".tantangan");
if (tantangan) {
    const centang = $$("input", tantangan);
    const isi = $(".tantangan-bar span", tantangan);
    const hitung = $(".tantangan-hitung", tantangan);
    const pesan = $(".tantangan-pesan", tantangan);
    const perbarui = () => {
        const n = centang.filter((c) => c.checked).length;
        isi.style.width = (n / centang.length) * 100 + "%";
        hitung.textContent = `${n} dari ${centang.length} kebiasaan selesai`;
        pesan.textContent =
            n === centang.length
                ? "Hebat! Semua kebiasaan sudah kamu lakukan. 🌍"
                : n >= 4
                ? "Sedikit lagi, lanjutkan!"
                : "Mulai dari yang paling mudah ya.";
    };
    centang.forEach((c) => c.addEventListener("change", perbarui));
    perbarui();
}

/* ===== DAFTAR HARGA BANK SAMPAH ===== */
const tabelHarga = $(".harga");
if (tabelHarga) {
    const semua = $$("tbody tr", tabelHarga);
    const judulKat = semua.filter((tr) => tr.classList.contains("kat-baris"));
    const barang = semua.filter((tr) => !tr.classList.contains("kat-baris"));
    const kolomCari = $("#cari-harga");
    const tombolKat = $$(".harga-filter button");
    const kosong = $("#harga-kosong");
    let kategori = "semua";

    const terapkan = () => {
        const q = kolomCari.value.trim().toLowerCase();
        let ada = 0;
        barang.forEach((tr) => {
            const cocok =
                (kategori === "semua" || tr.dataset.kat === kategori) &&
                (!q || tr.textContent.toLowerCase().includes(q));
            tr.hidden = !cocok;
            if (cocok) ada++;
        });
        judulKat.forEach((h) => {
            h.hidden = !barang.some((tr) => tr.dataset.kat === h.dataset.kat && !tr.hidden);
        });
        kosong.hidden = ada > 0;
    };

    kolomCari.addEventListener("input", terapkan);
    tombolKat.forEach((t) =>
        t.addEventListener("click", () => {
            kategori = t.dataset.kat;
            tombolKat.forEach((x) => {
                x.classList.toggle("aktif", x === t);
                x.setAttribute("aria-pressed", String(x === t));
            });
            terapkan();
        })
    );

    /* Penghitung perkiraan setoran */
    const pilih = $("#hitung-barang");
    if (pilih) {
        barang.forEach((tr, i) => {
            const o = document.createElement("option");
            o.value = i;
            o.textContent = `${tr.cells[1].textContent} (Rp${tr.cells[4].textContent}/${tr.dataset.satuan})`;
            pilih.appendChild(o);
        });
        const jumlah = $("#hitung-jumlah"), satuan = $("#hitung-satuan"), total = $("#hitung-total");
        const hitung = () => {
            const tr = barang[pilih.value];
            satuan.textContent = tr.dataset.satuan;
            const n = Math.max(0, parseFloat(jumlah.value) || 0);
            total.textContent = "Rp" + Math.round(n * Number(tr.dataset.harga)).toLocaleString("id-ID");
        };
        pilih.addEventListener("change", hitung);
        jumlah.addEventListener("input", hitung);
        hitung();
    }
}

/* ===== MESIN KUIS ===== */
/* i = emoji, t = pertanyaan, p = pilihan, b = nomor jawaban benar, j = penjelasan */
const BANK = {
    pilah: {
        jumlah: 6,
        tetap: true,
        auto: {
            nama: ["organik", "anorganik", "B3"],
            alasan: [
                "mudah terurai secara alami",
                "sulit terurai, tetapi banyak yang bisa didaur ulang",
                "mengandung bahan berbahaya dan harus dibuang terpisah",
            ],
        },
        soal: [
            { i: "🍌", t: "Kulit pisang", b: 0 },
            { i: "🍂", t: "Daun kering", b: 0 },
            { i: "🥬", t: "Sisa sayuran", b: 0 },
            { i: "🍎", t: "Bonggol apel", b: 0 },
            { i: "🥫", t: "Kaleng bekas", b: 1 },
            { i: "🧴", t: "Botol plastik", b: 1 },
            { i: "🛍️", t: "Kantong plastik", b: 1 },
            { i: "🥤", t: "Gelas plastik", b: 1 },
            { i: "🔋", t: "Baterai bekas", b: 2 },
            { i: "💡", t: "Lampu bekas", b: 2 },
            { i: "💊", t: "Obat kedaluwarsa", b: 2 },
        ].map((s) => ({ ...s, p: ["Organik", "Anorganik", "B3"] })),
    },
    jenis: {
        tetap: true,
        soal: [
            { i: "🍂", t: "Sampah organik mudah terurai secara alami.", b: 0, j: "Sisa makanan dan daun bisa terurai oleh alam." },
            { i: "🔋", t: "Baterai bekas boleh dibuang ke tempat sampah biasa.", b: 1, j: "Baterai termasuk B3 dan harus dipisahkan." },
            { i: "🧴", t: "Botol plastik termasuk sampah anorganik.", b: 0, j: "Plastik sulit terurai, jadi termasuk anorganik." },
            { i: "🌱", t: "Sampah organik bisa diolah menjadi kompos.", b: 0, j: "Kompos berguna untuk menyuburkan tanaman." },
            { i: "⏳", t: "Sampah anorganik hilang sendiri dalam beberapa hari.", b: 1, j: "Sampah anorganik butuh waktu sangat lama untuk terurai." },
            { i: "🚧", t: "Sampah yang menyumbat selokan bisa memicu banjir.", b: 0, j: "Air hujan jadi sulit mengalir saat selokan tersumbat." },
            { i: "🔥", t: "Membakar sampah sembarangan adalah cara aman mengurangi sampah.", b: 1, j: "Asapnya mencemari udara. Lebih baik dipilah dan diolah." },
        ].map((s) => ({ ...s, p: ["Benar", "Salah"] })),
    },
    tips: {
        soal: [
            { i: "🛍️", t: "Cara paling mudah mengurangi plastik saat berbelanja?", p: ["Membawa tas belanja sendiri", "Meminta kantong plastik tiap barang", "Membeli banyak barang kemasan kecil", "Membakar plastik di rumah"], b: 0 },
            { i: "💧", t: "Kapan keran sebaiknya dimatikan?", p: ["Saat menyikat gigi atau menyabuni tangan", "Hanya saat air habis", "Tidak perlu dimatikan", "Setelah selesai mandi saja"], b: 0 },
            { i: "🌳", t: "Apa manfaat menanam pohon?", p: ["Menyerap karbon dioksida dan menghasilkan oksigen", "Membuat udara makin panas", "Menambah banyak sampah", "Mengurangi tanah"], b: 0 },
            { i: "🧃", t: "Mana yang bisa dipakai berulang kali?", p: ["Botol minum isi ulang", "Sedotan plastik sekali pakai", "Gelas plastik sekali pakai", "Kantong plastik tipis"], b: 0 },
            { i: "🌧️", t: "Air hujan yang ditampung cocok dipakai untuk...", p: ["Menyiram tanaman", "Diminum langsung tanpa diolah", "Mengganti bensin", "Membuat plastik"], b: 0 },
        ],
    },
    laut: {
        tetap: true,
        soal: [
            { i: "🏞️", t: "Banyak sampah di laut berasal dari daratan.", b: 0, j: "Sampah terbawa hujan dan sungai sampai ke laut." },
            { i: "🌧️", t: "Sampah yang dibuang di selokan tidak akan sampai ke laut.", b: 1, j: "Selokan bermuara ke sungai, lalu ke laut." },
            { i: "🐢", t: "Penyu bisa mengira kantong plastik sebagai ubur-ubur.", b: 0, j: "Penyu sering menelan plastik karena salah mengira makanan." },
            { i: "⏳", t: "Plastik di laut hilang sendiri dalam beberapa bulan.", b: 1, j: "Plastik justru pecah menjadi mikroplastik yang tetap bertahan." },
            { i: "🏖️", t: "Membawa pulang sampah dari pantai membantu menjaga laut.", b: 0, j: "Sampah yang dibawa pulang tidak akan hanyut ke laut." },
        ].map((s) => ({ ...s, p: ["Fakta", "Mitos"] })),
    },
    daur: {
        soal: [
            { i: "🪴", t: "Apa yang dibuat di bagian bawah pot dari botol bekas?", p: ["Lubang drainase agar air tidak menggenang", "Tidak perlu apa-apa", "Lubang besar di samping", "Lapisan plastik tambahan"], b: 0 },
            { i: "✂️", t: "Siapa yang sebaiknya memotong botol dengan cutter?", p: ["Orang dewasa atau dengan pendampingan", "Anak kecil sendirian", "Siapa saja tanpa hati-hati", "Tidak perlu hati-hati"], b: 0 },
            { i: "🥬", t: "Sisa sayuran dan daun kering cocok diolah menjadi...", p: ["Kompos", "Baterai", "Plastik", "Kaca"], b: 0 },
            { i: "🧴", t: "Sebelum dipakai ulang, botol bekas sebaiknya...", p: ["Dicuci bersih", "Langsung dipakai", "Dibakar", "Dibiarkan kotor"], b: 0 },
        ],
    },
    kegiatan: {
        soal: [
            { i: "🧹", t: "Membersihkan lingkungan bersama-sama disebut...", p: ["Kerja bakti", "Belanja bulanan", "Lomba lari", "Kemping"], b: 0 },
            { i: "🌱", t: "Menanam dan merawat tanaman agar lingkungan hijau disebut...", p: ["Penghijauan", "Pembangunan", "Penebangan", "Pengeboran"], b: 0 },
            { i: "🧤", t: "Perlengkapan yang perlu disiapkan sebelum kerja bakti?", p: ["Sarung tangan, karung, dan sapu", "Hanya ponsel", "Petasan", "Tidak perlu apa-apa"], b: 0 },
            { i: "🗑️", t: "Setelah dikumpulkan, sampah sebaiknya...", p: ["Dipilah sesuai jenisnya", "Dicampur semua", "Dibakar di tempat", "Dibuang ke sungai"], b: 0 },
        ],
    },
    bank: {
        soal: [
            { i: "💰", t: "Menurut daftar harga, mana yang dihargai lebih tinggi per kg?", p: ["Gelas plastik bening yang bersih", "Gelas plastik bening yang kotor", "Harganya sama saja", "Tidak dibeli"], b: 0, j: "Yang bersih Rp6.200 per kg, yang kotor Rp3.900 per kg." },
            { i: "🍾", t: "Botol kaca di bank sampah dihitung per...", p: ["Pcs (buah)", "Kg", "Liter", "Meter"], b: 0 },
            { i: "🧴", t: "Sebelum menyetor botol plastik, sebaiknya...", p: ["Lepas tutup dan label, lalu bersihkan", "Biarkan kotor dan berlabel", "Campur dengan kaleng", "Basahi dengan oli"], b: 0 },
            { i: "🍳", t: "Minyak jelantah adalah...", p: ["Minyak goreng bekas pakai", "Minyak tanah", "Minyak wangi", "Minyak ikan"], b: 0 },
            { i: "🌱", t: "Hasil olahan sampah organik yang dibeli bank sampah?", p: ["Kompos dan kasgot", "Baterai", "Kaca", "Karton"], b: 0, j: "Kasgot adalah kotoran maggot BSF yang dikeringkan." },
            { i: "🔩", t: "Logam mana yang harganya paling tinggi di daftar?", p: ["Tembaga", "Besi seng", "Kaleng makanan", "Besi tipis"], b: 0, j: "Tembaga Rp150.000 per kg." },
        ],
    },
    umum: {
        jumlah: 8,
        soal: [
            { i: "🍂", t: "Sampah yang mudah terurai disebut...", p: ["Organik", "Anorganik", "B3", "Residu logam"], b: 0 },
            { i: "⚠️", t: "B3 adalah singkatan dari...", p: ["Bahan Berbahaya dan Beracun", "Bahan Baik dan Bersih", "Benda Bekas Biasa", "Barang Bekas Berguna"], b: 0 },
            { i: "♻️", t: "Apa yang dimaksud dengan 3R?", p: ["Reduce, Reuse, Recycle", "Read, Write, Run", "Rain, River, Road", "Rest, Relax, Repeat"], b: 0 },
            { i: "📉", t: "Reduce berarti...", p: ["Mengurangi penggunaan", "Memakai ulang", "Mendaur ulang", "Membuang"], b: 0 },
            { i: "🔁", t: "Reuse berarti...", p: ["Memakai kembali", "Mengurangi", "Membuang", "Membakar"], b: 0 },
            { i: "🏭", t: "Recycle berarti...", p: ["Mengolah menjadi barang baru", "Membuang", "Memakai sekali saja", "Membakar"], b: 0 },
            { i: "📜", t: "Nama AmorNatur diambil dari bahasa...", p: ["Latin", "Inggris", "Arab", "Jawa"], b: 0 },
            { i: "🔬", t: "Mikroplastik adalah...", p: ["Serpihan plastik yang sangat kecil", "Plastik berwarna hijau", "Plastik yang bisa dimakan", "Plastik dari tumbuhan"], b: 0 },
            { i: "🌳", t: "Gas yang dilepaskan pohon saat fotosintesis?", p: ["Oksigen", "Karbon monoksida", "Metana", "Klorin"], b: 0 },
        ],
    },
};

function mulaiKuis(el) {
    const d = BANK[el.dataset.kuis];
    if (!d) return;

    el.innerHTML =
        '<p class="kuis-skor"></p><div class="kuis-bar"><span></span></div>' +
        '<div class="kuis-benda" aria-hidden="true"></div><p class="kuis-nama"></p>' +
        '<div class="kuis-pilihan"></div><p class="kuis-umpan" aria-live="polite"></p>' +
        '<button type="button" class="tombol kuis-lanjut" hidden></button>';

    const skor = $(".kuis-skor", el), isi = $(".kuis-bar span", el);
    const benda = $(".kuis-benda", el), nama = $(".kuis-nama", el);
    const pil = $(".kuis-pilihan", el), umpan = $(".kuis-umpan", el);
    const lanjut = $(".kuis-lanjut", el);
    let soal = [], no = 0, nilai = 0;

    function mulai() {
        soal = acak(d.soal).slice(0, d.jumlah || d.soal.length);
        no = 0;
        nilai = 0;
        tampil();
    }

    function tampil() {
        const s = soal[no];
        skor.textContent = `Soal ${no + 1} dari ${soal.length} · Skor ${nilai}`;
        isi.style.width = (no / soal.length) * 100 + "%";
        benda.textContent = s.i || "❓";
        benda.classList.remove("baru");
        void benda.offsetWidth;
        benda.classList.add("baru");
        nama.textContent = s.t;
        umpan.textContent = "";
        umpan.className = "kuis-umpan";
        lanjut.hidden = true;
        pil.hidden = false;

        let opsi = s.p.map((x, k) => ({ x, ok: k === s.b }));
        if (!d.tetap) opsi = acak(opsi);
        pil.className = "kuis-pilihan" + (opsi.some((o) => o.x.length > 16) ? " panjang" : "");
        pil.innerHTML = "";

        const tombol = opsi.map((o) => {
            const b = document.createElement("button");
            b.type = "button";
            b.textContent = o.x;
            b.addEventListener("click", () => jawab(b, o));
            pil.appendChild(b);
            return [b, o];
        });

        function jawab(dipilih, o) {
            if (o.ok) nilai++;
            tombol.forEach(([b, x]) => {
                b.disabled = true;
                if (x.ok) b.classList.add("benar");
                else if (b === dipilih) b.classList.add("salah");
            });
            let alasan = s.j || "";
            if (!alasan && d.auto) alasan = `${s.t} termasuk sampah ${d.auto.nama[s.b]} karena ${d.auto.alasan[s.b]}.`;
            if (!alasan && !o.ok) alasan = `Jawaban yang benar: ${s.p[s.b]}.`;
            umpan.textContent = (o.ok ? "Benar! " : "Belum tepat. ") + alasan;
            umpan.classList.add(o.ok ? "ok" : "gagal");
            skor.textContent = `Soal ${no + 1} dari ${soal.length} · Skor ${nilai}`;
            lanjut.textContent = no === soal.length - 1 ? "Lihat hasil" : "Soal berikutnya";
            lanjut.hidden = false;
            lanjut.focus();
        }
    }

    function selesai() {
        const persen = nilai / soal.length;
        skor.textContent = "Selesai";
        isi.style.width = "100%";
        benda.textContent = persen >= 0.7 ? "🌍" : "🌱";
        nama.textContent = `Skor kamu ${nilai} dari ${soal.length}`;
        umpan.className = "kuis-umpan";
        umpan.textContent =
            persen === 1
                ? "Sempurna! Kamu sudah jago."
                : persen >= 0.7
                ? "Bagus! Tinggal sedikit lagi."
                : "Baca lagi halamannya, lalu coba ulang.";
        pil.hidden = true;
        lanjut.textContent = "Main lagi";
        lanjut.hidden = false;
    }

    lanjut.addEventListener("click", () => {
        if (pil.hidden) return mulai();
        no++;
        no < soal.length ? tampil() : selesai();
    });

    mulai();
}

$$("[data-kuis]").forEach(mulaiKuis);
