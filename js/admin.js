// ======================================================
// KOPI BANUA ADMIN
// PERTEMUAN 11 + 12 + 13 + 14
// ======================================================

// ======================================================
// 1. KONFIGURASI DAN FUNGSI BANTU
// ======================================================

const KUNCI = "pesananKopiBanua";
const KUNCI_PRODUK = "produkKopiBanua";
const KUNCI_TEMA = "temaAdmin";

function ambilPesanan() {
  try {
    const data = JSON.parse(localStorage.getItem(KUNCI));
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Data pesanan tidak valid:", error);
    return [];
  }
}

function simpanPesanan(data) {
  localStorage.setItem(KUNCI, JSON.stringify(data));
}

function formatRupiah(angka) {
  return "Rp " + Number(angka || 0).toLocaleString("id-ID");
}

function beriTahu(pesan) {
  const toast = document.querySelector("#toastInfo");
  const isi = document.querySelector("#toastPesan");

  if (!toast || !isi) return;

  isi.textContent = pesan;

  bootstrap.Toast.getOrCreateInstance(toast).show();
}

// ======================================================
// 2. DASHBOARD - PERTEMUAN 11
// ======================================================

const isiTabel = document.querySelector("#isi-tabel");

const warnaStatus = {
  Baru: "warning",
  Diproses: "info",
  Selesai: "success",
};

function isiStatistik() {
  const semua = ambilPesanan();

  let pendapatan = 0;
  let baru = 0;

  const pelanggan = [];

  semua.forEach(function (p) {
    pendapatan += Number(p.total || 0);

    if ((p.status || "Baru") === "Baru") {
      baru++;
    }

    const nomorWA = String(p.wa || "");

    if (nomorWA && !pelanggan.includes(nomorWA)) {
      pelanggan.push(nomorWA);
    }
  });

  document.querySelector("#stat-pesanan").textContent = semua.length;

  document.querySelector("#stat-baru").textContent = baru;

  document.querySelector("#stat-pendapatan").textContent =
    formatRupiah(pendapatan);

  document.querySelector("#stat-pelanggan").textContent = pelanggan.length;
}

// Menampilkan tabel pesanan
function isiTabelPesanan() {
  const semua = [...ambilPesanan()].reverse();

  isiTabel.innerHTML = "";

  if (semua.length === 0) {
    isiTabel.innerHTML = `
            <tr>
                <td colspan="6"
                    class="text-center text-secondary py-4">
                    Belum ada pesanan.
                </td>
            </tr>
        `;
  }

  semua.forEach(function (p) {
    const baris = document.createElement("tr");

    const status = p.status || "Baru";
    const warna = warnaStatus[status] || "secondary";

    baris.innerHTML = `
            <td class="fw-semibold text-nowrap"></td>
            <td></td>
            <td class="text-end"></td>
            <td class="text-end text-nowrap"></td>

            <td>
                <span class="badge text-bg-${warna}"></span>
            </td>

            <td class="text-end">
                <div class="btn-group btn-group-sm">

                    <button type="button"
                        class="btn btn-outline-primary"
                        data-aksi="Diproses">
                        Proses
                    </button>

                    <button type="button"
                        class="btn btn-outline-success"
                        data-aksi="Selesai">
                        Selesai
                    </button>

                    <button type="button"
                        class="btn btn-outline-danger"
                        data-aksi="hapus">
                        Hapus
                    </button>

                </div>
            </td>
        `;

    const kolom = baris.querySelectorAll("td");

    kolom[0].textContent = p.nama || "-";
    kolom[1].textContent = p.menu || "-";
    kolom[2].textContent = p.jumlah || 0;
    kolom[3].textContent = formatRupiah(p.total);

    baris.querySelector(".badge").textContent = status;

    baris.querySelectorAll("button").forEach(function (tombol) {
      tombol.dataset.id = p.id;
    });

    isiTabel.appendChild(baris);
  });

  document.querySelector("#jumlah-pesanan").textContent =
    semua.length + " Pesanan";
}

// ======================================================
// 3. PROGRESS STATUS PESANAN - PERTEMUAN 14
// ======================================================

function isiProgres() {
  const semua = ambilPesanan();

  const daftarStatus = ["Baru", "Diproses", "Selesai"];

  daftarStatus.forEach(function (status) {
    const jumlah = semua.filter(function (p) {
      return (p.status || "Baru") === status;
    }).length;

    const persen =
      semua.length > 0 ? Math.round((jumlah / semua.length) * 100) : 0;

    const elemen = document.querySelector("#progres-" + status);

    if (!elemen) return;

    elemen.style.width = persen + "%";

    elemen.setAttribute("aria-valuenow", persen);
    elemen.setAttribute("aria-valuemin", "0");
    elemen.setAttribute("aria-valuemax", "100");

    const batang = elemen.querySelector(".progress-bar");

    batang.textContent = persen > 0 ? persen + "%" : "";
  });
}

// ======================================================
// 4. MEMUAT DASHBOARD
// ======================================================

function muatDashboard() {
  isiStatistik();

  isiTabelPesanan();

  isiProgres();
}

// ======================================================
// 5. MODAL DAN UBAH STATUS - PERTEMUAN 12
// ======================================================

if (isiTabel) {
  muatDashboard();

  const elemenModal = document.querySelector("#modalHapus");

  const modalHapus = new bootstrap.Modal(elemenModal);

  let idDihapus = null;

  // Event delegation tombol tabel
  isiTabel.addEventListener("click", function (e) {
    const tombol = e.target.closest("button");

    if (!tombol) return;

    const id = tombol.dataset.id;

    // Tombol hapus
    if (tombol.dataset.aksi === "hapus") {
      idDihapus = id;

      modalHapus.show();

      return;
    }

    // Tombol proses atau selesai
    const semua = ambilPesanan();

    const pesanan = semua.find(function (p) {
      return String(p.id) === String(id);
    });

    if (!pesanan) return;

    pesanan.status = tombol.dataset.aksi;

    simpanPesanan(semua);

    muatDashboard();

    beriTahu("Status pesanan menjadi " + tombol.dataset.aksi + "!");
  });

  // Konfirmasi hapus
  document
    .querySelector("#konfirmasi-hapus")
    .addEventListener("click", function () {
      if (idDihapus === null) return;

      const sisa = ambilPesanan().filter(function (p) {
        return String(p.id) !== String(idDihapus);
      });

      simpanPesanan(sisa);

      modalHapus.hide();

      idDihapus = null;

      muatDashboard();

      beriTahu("Pesanan berhasil dihapus.");
    });
}

// ======================================================
// 6. DATA PRODUK - PERTEMUAN 13
// ======================================================

const produkAwal = [
  {
    nama: "Kopi Susu Gula Aren",
    kategori: "Kopi",
    harga: 18000,
  },

  {
    nama: "Americano Panas",
    kategori: "Kopi",
    harga: 15000,
  },

  {
    nama: "Teh Tarik",
    kategori: "Non-Kopi",
    harga: 14000,
  },

  {
    nama: "Es Jeruk Peras",
    kategori: "Non-Kopi",
    harga: 12000,
  },

  {
    nama: "Roti Bakar Srikaya",
    kategori: "Camilan",
    harga: 16000,
  },

  {
    nama: "Wadai Bingka Kentang",
    kategori: "Camilan",
    harga: 18000,
  },
];

const warnaKategori = {
  Kopi: "primary",
  "Non-Kopi": "info",
  Camilan: "warning",
};

function ambilProduk() {
  try {
    const data = localStorage.getItem(KUNCI_PRODUK);

    if (data === null) {
      return produkAwal;
    }

    const hasil = JSON.parse(data);

    return Array.isArray(hasil) ? hasil : produkAwal;
  } catch (error) {
    console.error("Data produk tidak valid:", error);

    return produkAwal;
  }
}

function simpanProduk(data) {
  localStorage.setItem(KUNCI_PRODUK, JSON.stringify(data));
}

// ======================================================
// 7. MENAMPILKAN PRODUK
// ======================================================

const isiProduk = document.querySelector("#isi-produk");

function tampilkanProduk() {
  const semua = ambilProduk();

  isiProduk.innerHTML = "";

  if (semua.length === 0) {
    isiProduk.innerHTML = `
            <tr>
                <td colspan="4"
                    class="text-center text-secondary py-4">
                    Belum ada produk.
                </td>
            </tr>
        `;
  }

  semua.forEach(function (p, i) {
    const baris = document.createElement("tr");

    const warna = warnaKategori[p.kategori] || "secondary";

    baris.innerHTML = `
            <td class="fw-semibold"></td>

            <td>
                <span class="badge text-bg-${warna}"></span>
            </td>

            <td class="text-end text-nowrap"></td>

            <td class="text-end">
                <button type="button"
                    class="btn btn-outline-danger btn-sm"
                    data-urutan="${i}">
                    Hapus
                </button>
            </td>
        `;

    const kolom = baris.querySelectorAll("td");

    kolom[0].textContent = p.nama || "-";

    baris.querySelector(".badge").textContent = p.kategori || "-";

    kolom[2].textContent = formatRupiah(p.harga);

    isiProduk.appendChild(baris);
  });

  document.querySelector("#jumlah-produk").textContent =
    semua.length + " Produk";
}

// ======================================================
// 8. FORM DAN VALIDASI PRODUK
// ======================================================

if (isiProduk) {
  const formProduk = document.querySelector("#form-produk");

  tampilkanProduk();

  formProduk.addEventListener("submit", function (e) {
    e.preventDefault();

    if (!formProduk.checkValidity()) {
      formProduk.classList.add("was-validated");

      return;
    }

    const nama = document.querySelector("#nama-produk").value.trim();

    const kategori = document.querySelector("#kategori-produk").value;

    const harga = Number(document.querySelector("#harga-produk").value);

    if (nama.length < 3 || harga < 1000 || !kategori) {
      formProduk.classList.add("was-validated");

      return;
    }

    const semua = ambilProduk();

    semua.push({
      nama: nama,
      kategori: kategori,
      harga: harga,
    });

    simpanProduk(semua);

    formProduk.reset();

    formProduk.classList.remove("was-validated");

    tampilkanProduk();

    beriTahu("Produk berhasil disimpan.");
  });

  // Hapus produk
  isiProduk.addEventListener("click", function (e) {
    const tombol = e.target.closest("button");

    if (!tombol || tombol.dataset.urutan === undefined) {
      return;
    }

    const urutan = Number(tombol.dataset.urutan);

    if (confirm("Apakah kamu yakin ingin menghapus produk ini?")) {
      const semua = ambilProduk();

      semua.splice(urutan, 1);

      simpanProduk(semua);

      tampilkanProduk();

      beriTahu("Produk berhasil dihapus.");
    }
  });
}

// ======================================================
// 9. MODE GELAP DAN TERANG - PERTEMUAN 14
// ======================================================

const tombolTema = document.querySelector("#ganti-mode");

// Menerapkan tema
function terapkanTema(tema) {
  document.documentElement.setAttribute("data-bs-theme", tema);

  if (tombolTema) {
    tombolTema.textContent = tema === "dark" ? "Mode Terang" : "Mode Gelap";

    tombolTema.setAttribute("aria-pressed", tema === "dark" ? "true" : "false");
  }
}

// Membaca tema yang tersimpan
const temaTersimpan = localStorage.getItem(KUNCI_TEMA) || "light";

terapkanTema(temaTersimpan);

// Tombol ganti tema
if (tombolTema) {
  tombolTema.addEventListener("click", function () {
    const temaSekarang = document.documentElement.getAttribute("data-bs-theme");

    const temaBaru = temaSekarang === "dark" ? "light" : "dark";

    localStorage.setItem(KUNCI_TEMA, temaBaru);

    terapkanTema(temaBaru);
  });
}

// ======================================================
// AKHIR ADMIN.JS
// PERTEMUAN 11 + 12 + 13 + 14
// ======================================================
