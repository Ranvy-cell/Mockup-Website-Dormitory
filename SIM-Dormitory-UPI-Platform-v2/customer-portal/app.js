/**
 * ============================================================================
 * CUSTOMER PORTAL CONTROLLER — MULTI-PAGE FLOW & INTERACTIVE TRANSITIONS (app.js)
 * Mendukung:
 * 1. PageTransitionManager -> Animasi tirai transisi UPI Crimson & Gold antar-halaman
 * 2. index.html            -> Preloader, Animasi, Live Availability, DORA AI
 * 3. booking.html          -> Kalkulator Harga Live & Redirect Animasi ke payment.html
 * 4. payment.html          -> Invoice VA SINTAG, Upload Bukti Bayar & Status Kamar
 * ============================================================================
 */

(function () {
  let demoReceiptFilename = "";
  let activeBooking = null;
  const TRANSITION_STORAGE_KEY = "upi_nav_transition_v1";
  const LANGUAGE_STORAGE_KEY = "dormitory_site_language";
  const ENGLISH_COPY = {
    "The Education University · Bumi Siliwangi": "The Education University · Bumi Siliwangi",
    "Reservasi Mandiri": "Self-Service Reservation",
    "Tagihan & Konfirmasi VA": "Invoice & VA Confirmation",
    "Detail Reservasi": "Reservation Details",
    "Pembayaran VA": "VA Payment",
    "Konfirmasi Kamar": "Room Confirmation",
    "Beranda": "Home",
    "Unit & Tarif": "Rooms & Rates",
    "Alur Layanan": "How It Works",
    "Cek & Bayar Tagihan": "Check & Pay Invoice",
    "Tanya AI": "Ask AI",
    "Pesan Kamar": "Book a Room",
    "Terintegrasi Virtual Account SINTAG UPI": "Integrated with UPI SINTAG Virtual Account",
    "Hunian Resmi Kampus UPI untuk Delegasi Internasional & Mitra Nasional.": "Official UPI accommodation for international delegations and national partners.",
    "Cek ketersediaan 200 kamar secara langsung, ajukan reservasi individu maupun rombongan (PIC), dan kelola pembayaran Virtual Account SINTAG dalam satu sistem terpadu.": "Check availability across 200 rooms, reserve individually or as a group, and manage SINTAG Virtual Account payments in one place.",
    "Pesan Kamar Sekarang →": "Book a Room →",
    "Cek Status & Bayar VA": "Check Status & Pay VA",
    "Total Kamar (Gedung A & B)": "Total Rooms (Buildings A & B)",
    "Kamar Tersedia Saat Ini": "Rooms Currently Available",
    "Layanan Mandiri & DORA AI": "Self-Service & DORA AI",
    "Ketersediaan Real-Time": "Live Availability",
    "Kapasitas Gedung A & B": "Building A & B Capacity",
    "Konsultasikan kebutuhan kamar dan tarif dengan DORA AI.": "Ask DORA AI about room availability and rates.",
    "Tarif & Fasilitas": "Rates & Facilities",
    "Pilihan Skema Hunian Dormitory UPI": "Dormitory UPI Accommodation Options",
    "Tarif resmi berbasis kamar (kapasitas 2 orang/kamar) untuk pemesanan individu maupun kolektif.": "Official per-room rates for individual or group bookings (up to two guests per room).",
    "Skema Harian": "Daily Stay",
    "Skema Bulanan": "Monthly Stay",
    "/ kamar / malam": "/ room / night",
    "/ kamar / bulan": "/ room / month",
    "Kunjungan Singkat & Tamu Institusi": "Short Stays & Institutional Guests",
    "Ideal untuk dosen tamu, asesor akreditasi, short-course, dan kegiatan akademik singkat.": "Ideal for visiting lecturers, accreditation assessors, short courses, and brief academic visits.",
    "Kapasitas 2 orang per kamar (Twin Bed)": "Up to two guests per room (twin beds)",
    "Kamar mandi dalam, meja belajar & lemari": "En-suite bathroom, desk, and wardrobe",
    "Akses Wi-Fi kampus & keamanan 24 jam": "Campus Wi-Fi and 24-hour security",
    "Distribusi air minum galon resmi (Al'masum)": "Official bottled-water service (Al'masum)",
    "Pesan Skema Harian →": "Book a Daily Stay →",
    "Rekomendasi Program & Rombongan": "Recommended for Programs & Groups",
    "Mahasiswa Internasional & Peserta Pelatihan": "International Students & Training Participants",
    "Khusus masa studi atau pelatihan jangka menengah (DKUI, Program Gasing, SMK Go Global).": "For medium-term study or training programs (DKUI, Gasing, SMK Go Global).",
    "Efisiensi biaya hingga 83% dibanding tarif harian": "Save up to 83% compared with daily rates",
    "Pendaftaran kolektif satu pintu melalui Koordinator (PIC)": "One group application through a coordinator (PIC)",
    "Penempatan klaster lantai terstruktur (Gedung A / B)": "Organized floor placement (Building A or B)",
    "Akses fasilitas laundry di Lantai 5 & ruang komunal": "Access to the fifth-floor laundry and common room",
    "Pesan Skema Bulanan →": "Book a Monthly Stay →",
    "Proses Terintegrasi": "Integrated Process",
    "Tiga Langkah Mudah Reservasi": "Three Easy Steps to Reserve",
    "Seluruh proses pemesanan hingga penerbitan nomor kamar dilakukan secara daring dan transparan.": "From booking to room assignment, the process is online and transparent.",
    "Ajukan Reservasi": "Submit a Reservation",
    "Bayar Virtual Account": "Pay by Virtual Account",
    "Terima Nomor Kamar": "Receive Your Room Assignment",
    "Bantuan & Informasi": "Help & Information",
    "Pertanyaan yang Sering Diajukan": "Frequently Asked Questions",
    "Formulir Pemesanan Kamar": "Room Reservation Form",
    "Lengkapi data pemesan atau koordinator rombongan (PIC) untuk menerbitkan Virtual Account SINTAG.": "Enter the guest or group coordinator details to issue a SINTAG Virtual Account.",
    "Sudah punya Kode Booking? Cek Tagihan →": "Have a booking code? Check your invoice →",
    "Data Pemesan / Koordinator (PIC)": "Guest / Group Coordinator Details",
    "Nama Lengkap / PIC Rombongan *": "Full Name / Group Coordinator *",
    "Kategori Program *": "Program Category *",
    "Mahasiswa Internasional (DKUI)": "International Students (DKUI)",
    "Program Gasing (Nasional)": "Gasing Program (National)",
    "Tamu Kerjasama / Umum": "Partner / General Guest",
    "Asal Negara / Provinsi / Instansi *": "Country / Province / Institution *",
    "Detail Akomodasi": "Accommodation Details",
    "Pilihan Gedung *": "Preferred Building *",
    "Harian — Rp 300.000 / kamar / malam": "Daily — IDR 300,000 / room / night",
    "Bulanan — Rp 1.500.000 / kamar / bulan": "Monthly — IDR 1,500,000 / room / month",
    "Wilayah Asal / Negara *": "Region / Country *",
    "Nomor WhatsApp Aktif *": "Active WhatsApp Number *",
    "Gedung Pilihan *": "Preferred Building *",
    "Skema Tarif *": "Rate Plan *",
    "Jumlah Kamar *": "Number of Rooms *",
    "Jumlah Tamu *": "Number of Guests *",
    "Tanggal Check-In *": "Check-in Date *",
    "Durasi Menginap *": "Length of Stay *",
    "Ringkasan Pesanan": "Booking Summary",
    "Unit Hunian": "Accommodation",
    "Kapasitas": "Capacity",
    "Durasi": "Duration",
    "Catatan Tambahan (Opsional)": "Additional Notes (Optional)",
    "Lanjut ke Pembayaran VA →": "Continue to VA Payment →",
    "Total Tagihan VA": "Total VA Invoice",
    "Lanjutkan ke Pembayaran VA": "Continue to VA Payment",
    "Cari Tagihan": "Find Invoice",
    "Kode Booking Anda": "Your Booking Code",
    "Masukkan kode booking untuk melihat tagihan VA, mengunggah bukti bayar, atau mengecek nomor kamar.": "Enter your booking code to view your VA invoice, upload payment proof, or check your room assignment.",
    "Cari atau Buat Reservasi Terlebih Dahulu": "Find or Create a Reservation First",
    "Buat Reservasi Baru →": "Create a New Reservation →",
    "INVOICE RESMI DORMITORY UPI": "OFFICIAL DORMITORY UPI INVOICE",
    "Total Tagihan": "Total Due",
    "Salin No. VA": "Copy VA Number",
    "Salin Nominal": "Copy Amount",
    "Berkas Bukti Transfer": "Transfer Receipt",
    "Kode uji coba cepat:": "Quick test codes:",
    "Belum Bayar": "Unpaid",
    "Verifikasi": "Under Review",
    "Lunas": "Paid",
    "Reservasi Berhasil Diterbitkan!": "Reservation Created Successfully!",
    "Salin No. VA": "Copy VA Number",
    "Salin Nominal": "Copy Amount",
    "Cetak Halaman Tagihan": "Print Invoice",
    "Konfirmasi Pembayaran VA": "VA Payment Confirmation",
    "Bank / Kanal Pengirim *": "Sending Bank / Channel *",
    "Unggah Bukti Transfer": "Upload Transfer Receipt",
    "Cari Status Kamar": "Check Room Status",
    "Tanya AI UPI": "Ask UPI AI",
    "Menunggu Pembayaran": "Awaiting Payment",
    "Menunggu Verifikasi": "Awaiting Verification",
    "Terverifikasi": "Verified",
    "Harian": "Daily",
    "Bulanan": "Monthly",
    "Malam": "Nights",
    "Bulan": "Months",
    "Kamar": "Rooms",
    "Tamu": "Guests",
    "Unggah Bukti Pembayaran": "Upload Payment Proof",
    "Kirim Bukti Pembayaran": "Submit Payment Proof",
    "Tutup Chat": "Close Chat",
    "Kirim Pesan": "Send Message",
    "Kamar Kosong": "Available Rooms",
    "Info Tarif": "Rate Information",
    "Booking PIC": "Group Booking"
  };
  const originalTextNodes = new WeakMap();
  const originalAttributes = new WeakMap();
  const ENGLISH_ATTRIBUTES = {
    "Contoh: Azizbek Karimov": "Example: Azizbek Karimov",
    "Contoh: Uzbekistan / Papua / Bandung": "Example: Uzbekistan / Papua / Bandung",
    "Contoh: 081234567890": "Example: +62 812 3456 7890",
    "Contoh: Rombongan 8 peserta putri, mohon lantai berdekatan": "Example: Group of 8 guests; please assign nearby rooms",
    "Contoh: DRM-2026-017": "Example: DRM-2026-017",
    "Buka AI Chat Assistant": "Open AI Chat Assistant",
    "Buka menu navigasi": "Open navigation menu",
    "Tutup menu navigasi": "Close navigation menu"
  };

  function translateText(text, language) {
    if (language !== "en") return text;
    if (ENGLISH_COPY[text]) return ENGLISH_COPY[text];
    let match = text.match(/^(\d+)\s+(Malam|Bulan)$/i);
    if (match) return `${match[1]} ${match[2].toLowerCase() === "malam" ? "night(s)" : "month(s)"}`;
    match = text.match(/^(\d+)\s+Kamar\s+\(Maks\.\s*(\d+)\s+Tamu\)$/i);
    if (match) return `${match[1]} room(s) (max. ${match[2]} guests)`;
    match = text.match(/^(\d+)\s+kamar\s+×\s+(\d+)\s+malam\s+×\s+Rp\s+(.+)$/i);
    if (match) return `${match[1]} room(s) × ${match[2]} night(s) × IDR ${match[3]}`;
    return text;
  }

  function applySiteLanguage(language) {
    const lang = language === "en" ? "en" : "id";
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (!originalTextNodes.has(node)) originalTextNodes.set(node, node.nodeValue);
      const original = originalTextNodes.get(node);
      const key = original.trim();
      if (!key || node.parentElement?.closest("script,style,.language-switch")) continue;
      const translated = translateText(key, lang);
      const startSpace = original.match(/^\s*/)?.[0] || "";
      const endSpace = original.match(/\s*$/)?.[0] || "";
      node.nodeValue = `${startSpace}${translated}${endSpace}`;
    }

    document.documentElement.lang = lang;
    document.title = lang === "en"
      ? document.title.replace("Reservasi Kamar", "Room Reservations").replace("Pembayaran & Status Reservasi", "Payment & Reservation Status")
      : document.title.replace("Room Reservations", "Reservasi Kamar").replace("Payment & Reservation Status", "Pembayaran & Status Reservasi");
    document.querySelectorAll("[data-language]").forEach((button) => {
      const active = button.dataset.language === lang;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    document.querySelectorAll("[placeholder], [aria-label]").forEach((element) => {
      if (element.closest(".language-switch")) return;
      ["placeholder", "aria-label"].forEach((attribute) => {
        const value = element.getAttribute(attribute);
        if (value == null) return;
        let originals = originalAttributes.get(element);
        if (!originals) {
          originals = {};
          originalAttributes.set(element, originals);
        }
        if (!(attribute in originals)) originals[attribute] = value;
        const original = originals[attribute];
        element.setAttribute(attribute, lang === "en" ? (ENGLISH_ATTRIBUTES[original] || original) : original);
      });
    });
    try { localStorage.setItem(LANGUAGE_STORAGE_KEY, lang); } catch (_) { /* Private browsing may block storage. */ }
  }

  function initLanguageSwitch() {
    let savedLanguage = "id";
    try { savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY) || "id"; } catch (_) { /* Use Indonesian by default. */ }
    applySiteLanguage(savedLanguage);
    document.querySelectorAll("[data-language]").forEach((button) => {
      button.addEventListener("click", () => applySiteLanguage(button.dataset.language));
    });
    let languageUpdateQueued = false;
    const observer = new MutationObserver(() => {
      if (languageUpdateQueued) return;
      languageUpdateQueued = true;
      requestAnimationFrame(() => {
        languageUpdateQueued = false;
        let activeLanguage = "id";
        try { activeLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY) || "id"; } catch (_) { /* Keep default. */ }
        applySiteLanguage(activeLanguage);
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  function formatRupiah(val) {
    return "Rp " + Number(val || 0).toLocaleString("id-ID");
  }

  function showToast(msg) {
    const container = document.getElementById("custToastContainer");
    if (!container) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3500);
  }

  function getBadgeClass(status) {
    if (status === "Terverifikasi") return "badge-success";
    if (status === "Menunggu Verifikasi") return "badge-warning";
    return "badge-neutral";
  }

  // ==========================================================================
  // INTERACTIVE PAGE TRANSITION & REDIRECT ENGINE
  // ==========================================================================
  function getRouteMeta(rawUrl) {
    try {
      const url = new URL(rawUrl, window.location.href);
      const path = url.pathname.toLowerCase();
      const params = url.searchParams;

      if (path.endsWith("booking.html")) {
        const scheme = params.get("scheme");
        if (scheme === "bulanan") {
          return {
            eyebrow: "LANGKAH 1 · SKEMA BULANAN",
            title: "Menyiapkan Paket Hunian Bulanan",
            sub: "Memuat formulir reservasi & tarif Rp 1.500.000 / bulan..."
          };
        }
        if (scheme === "harian") {
          return {
            eyebrow: "LANGKAH 1 · SKEMA HARIAN",
            title: "Menyiapkan Paket Hunian Harian",
            sub: "Memuat formulir reservasi & tarif Rp 300.000 / malam..."
          };
        }
        return {
          eyebrow: "LANGKAH 1 · RESERVASI MANDIRI",
          title: "Membuka Formulir Pemesanan Kamar",
          sub: "Menyiapkan pilihan Gedung A / B & kalkulator tarif..."
        };
      }

      if (path.endsWith("payment.html")) {
        const code = params.get("code");
        const created = params.get("created") === "1";
        if (created && code) {
          return {
            eyebrow: "TERINTEGRASI VA SINTAG UPI",
            title: `Menerbitkan Invoice ${code}`,
            sub: "Menyiapkan Nomor Virtual Account SINTAG & rincian tagihan..."
          };
        }
        if (code) {
          return {
            eyebrow: "LANGKAH 2 · DETAIL TAGIHAN",
            title: `Memuat Reservasi ${code}`,
            sub: "Mengambil status pembayaran VA & alokasi kamar..."
          };
        }
        return {
          eyebrow: "LANGKAH 2 · PORTAL PEMBAYARAN",
          title: "Membuka Cek Status & Bayar VA",
          sub: "Menyiapkan layanan pelacakan tagihan Virtual Account SINTAG..."
        };
      }

      return {
        eyebrow: "DORMITORY UPI · BUMI SILIWANGI",
        title: "Kembali ke Beranda Portal",
        sub: "Memuat informasi layanan & ketersediaan 200 kamar..."
      };
    } catch (_) {
      return {
        eyebrow: "DORMITORY UPI",
        title: "Memuat Halaman...",
        sub: "Mohon tunggu sebentar..."
      };
    }
  }

  function applyTransitionLabels(meta) {
    if (!meta) return;
    const eyebrowEl = document.getElementById("transitionEyebrow");
    const titleEl = document.getElementById("transitionTitle");
    const subEl = document.getElementById("transitionSub");
    if (eyebrowEl && meta.eyebrow) eyebrowEl.textContent = meta.eyebrow;
    if (titleEl && meta.title) titleEl.textContent = meta.title;
    if (subEl && meta.sub) subEl.textContent = meta.sub;
  }

  function navigateWithTransition(targetUrl, customMeta = null) {
    const overlay = document.getElementById("upiPageTransition");
    const topBar = document.getElementById("upiTopRouteBar");
    const progress = document.getElementById("transitionProgress");

    if (!overlay) {
      window.location.href = targetUrl;
      return;
    }

    const meta = customMeta || getRouteMeta(targetUrl);
    applyTransitionLabels(meta);

    try {
      sessionStorage.setItem(
        TRANSITION_STORAGE_KEY,
        JSON.stringify({ ...meta, ts: Date.now() })
      );
    } catch (_) {
      // Ignore storage quota / private mode issues
    }

    overlay.classList.remove("is-entering", "is-lifting");
    // Force reflow so exit animation always plays smoothly
    void overlay.offsetWidth;
    overlay.classList.add("is-leaving");

    if (topBar) {
      topBar.classList.add("active");
      topBar.style.width = "78%";
    }
    if (progress) {
      progress.style.width = "82%";
    }

    setTimeout(() => {
      window.location.href = targetUrl;
    }, 360);
  }

  window.navigateWithTransition = navigateWithTransition;

  function revealSubpageElements() {
    const items = document.querySelectorAll(".subpage-enter");
    items.forEach((el, idx) => {
      setTimeout(() => {
        el.classList.add("is-entered");
      }, idx * 80);
    });
  }

  function initPageEntranceTransition() {
    const overlay = document.getElementById("upiPageTransition");
    const topBar = document.getElementById("upiTopRouteBar");
    const progress = document.getElementById("transitionProgress");

    let savedMeta = null;
    try {
      const raw = sessionStorage.getItem(TRANSITION_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Date.now() - Number(parsed.ts || 0) < 6000) {
          savedMeta = parsed;
        }
        sessionStorage.removeItem(TRANSITION_STORAGE_KEY);
      }
    } catch (_) {
      // Ignore
    }

    if (savedMeta) {
      applyTransitionLabels(savedMeta);
    }

    if (overlay && overlay.classList.contains("is-entering")) {
      if (progress) progress.style.width = "100%";
      if (topBar) topBar.style.width = "100%";

      setTimeout(() => {
        overlay.classList.remove("is-entering", "is-leaving");
        overlay.classList.add("is-lifting");
        if (topBar) {
          setTimeout(() => {
            topBar.classList.remove("active");
            topBar.style.width = "0%";
          }, 260);
        }
        revealSubpageElements();
      }, savedMeta ? 180 : 90);
    } else {
      revealSubpageElements();
    }
  }

  function initLinkInterceptors() {
    document.addEventListener("click", (e) => {
      const anchor = e.target.closest("a[href]");
      if (!anchor) return;

      // Ignore modified clicks, new tabs, or downloads
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        anchor.target === "_blank" ||
        anchor.hasAttribute("download")
      ) {
        return;
      }

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
        return;
      }

      // Only intercept internal customer portal HTML pages
      const targetUrl = new URL(anchor.href, window.location.href);
      if (targetUrl.origin !== window.location.origin) return;

      const currentDir = window.location.pathname.substring(0, window.location.pathname.lastIndexOf("/") + 1);
      const targetDir = targetUrl.pathname.substring(0, targetUrl.pathname.lastIndexOf("/") + 1);
      if (currentDir !== targetDir) return;

      const fileName = targetUrl.pathname.split("/").pop().toLowerCase();
      if (!["index.html", "booking.html", "payment.html", ""].includes(fileName)) return;

      // If same page + hash only, let smooth scroll handle it
      if (
        targetUrl.pathname === window.location.pathname &&
        targetUrl.search === window.location.search &&
        targetUrl.hash
      ) {
        return;
      }

      e.preventDefault();
      navigateWithTransition(targetUrl.href);
    });

    // Reset transition overlay cleanly on browser Back/Forward cache restore
    window.addEventListener("pageshow", (e) => {
      if (e.persisted) {
        const overlay = document.getElementById("upiPageTransition");
        const topBar = document.getElementById("upiTopRouteBar");
        if (overlay) {
          overlay.classList.remove("is-leaving", "is-entering");
          overlay.classList.add("is-lifting");
        }
        if (topBar) {
          topBar.classList.remove("active");
          topBar.style.width = "0%";
        }
        revealSubpageElements();
      }
    });
  }

  function initInteractiveRipples() {
    document.addEventListener("pointerdown", (e) => {
      const target = e.target.closest(".btn, .quick-code-link");
      if (!target || target.disabled) return;

      const rect = target.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const ripple = document.createElement("span");
      ripple.className = "btn-ripple";
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${e.clientY - rect.top - size / 2}px`;

      target.appendChild(ripple);
      setTimeout(() => ripple.remove(), 600);
    });
  }

  // ==========================================================================
  // PAGE 1: LANDING PAGE (index.html)
  // ==========================================================================
  function initLandingPage() {
    const preloader = document.getElementById("pagePreloader");
    const bar = document.getElementById("preloaderProgress");

    function triggerAnimations() {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      document.querySelectorAll(".reveal-up").forEach((el) => observer.observe(el));

      document.querySelectorAll("[data-counter]").forEach((el) => {
        const target = Number(el.dataset.counter || 0);
        let current = 0;
        const step = Math.max(1, Math.ceil(target / 30));
        const timer = setInterval(() => {
          current += step;
          if (current >= target) {
            el.textContent = target;
            clearInterval(timer);
          } else {
            el.textContent = current;
          }
        }, 24);
      });
    }

    if (preloader && bar) {
      let dismissed = false;
      const finish = () => {
        if (dismissed) return;
        dismissed = true;
        bar.style.width = "100%";
        setTimeout(() => {
          preloader.classList.add("loaded");
          triggerAnimations();
        }, 240);
      };
      bar.style.width = "65%";
      if (document.readyState === "complete") {
        setTimeout(finish, 180);
      } else {
        window.addEventListener("load", finish, { once: true });
        setTimeout(finish, 900);
      }
    }

    window.addEventListener("scroll", () => {
      document.getElementById("mainNavbar")?.classList.toggle("scrolled", window.scrollY > 20);
    });

    const mobileNavToggle = document.getElementById("mobileNavToggle");
    const mainNavbar = document.getElementById("mainNavbar");
    mobileNavToggle?.addEventListener("click", () => {
      const isOpen = mainNavbar.classList.toggle("mobile-menu-open");
      mobileNavToggle.setAttribute("aria-expanded", String(isOpen));
      mobileNavToggle.setAttribute("aria-label", isOpen ? "Tutup menu navigasi" : "Buka menu navigasi");
      mobileNavToggle.querySelector("span").textContent = isOpen ? "×" : "☰";
    });
    document.querySelectorAll("#primaryNavLinks .nav-link").forEach((link) => {
      link.addEventListener("click", () => {
        mainNavbar?.classList.remove("mobile-menu-open");
        mobileNavToggle?.setAttribute("aria-expanded", "false");
        if (mobileNavToggle) {
          mobileNavToggle.setAttribute("aria-label", "Buka menu navigasi");
          mobileNavToggle.querySelector("span").textContent = "☰";
        }
      });
    });

    // Load live room availability
    CustomerAPI.getAvailability().then((res) => {
      const avail = res.data;
      const heroAvail = document.getElementById("liveAvailableRoomsHero");
      if (heroAvail) heroAvail.textContent = `${avail.availableRooms} Kamar`;

      const textA = document.getElementById("gedungAStatusText");
      const barA = document.getElementById("gedungABar");
      if (textA && barA) {
        textA.textContent = `${avail.gedungA.available} tersedia / ${avail.gedungA.capacity} kamar`;
        barA.style.width = `${avail.gedungA.occupied}%`;
      }

      const textB = document.getElementById("gedungBStatusText");
      const barB = document.getElementById("gedungBBar");
      if (textB && barB) {
        textB.textContent = `${avail.gedungB.available} tersedia / ${avail.gedungB.capacity} kamar`;
        barB.style.width = `${avail.gedungB.occupied}%`;
      }
    }).catch((err) => {
      console.warn("Gagal memuat ketersediaan kamar:", err);
    });

    // DORA AI Chat Widget
    const chatWindow = document.getElementById("aiChatWindow");
    const messagesBox = document.getElementById("aiChatMessages");
    const chatForm = document.getElementById("aiChatForm");
    const userInput = document.getElementById("aiUserInput");

    if (chatWindow && messagesBox && chatForm && userInput) {
      const openChat = () => {
        chatWindow.classList.remove("hidden");
        userInput.focus();
      };
      const closeChat = () => chatWindow.classList.add("hidden");

      document.getElementById("aiFloatingBtn")?.addEventListener("click", () => {
        chatWindow.classList.toggle("hidden");
        if (!chatWindow.classList.contains("hidden")) userInput.focus();
      });
      document.getElementById("closeAiChatBtn")?.addEventListener("click", closeChat);
      document.getElementById("openAiHeaderBtn")?.addEventListener("click", openChat);
      document.getElementById("teaserChatTrigger")?.addEventListener("click", openChat);

      const appendMessage = (sender, text, meta = null) => {
        const bubble = document.createElement("div");
        bubble.className = `msg-bubble ${sender === "user" ? "msg-user" : "msg-bot"}`;
        bubble.innerHTML = text.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");

        if (meta && meta.actionLabel && meta.actionUrl) {
          const link = document.createElement("a");
          link.href = meta.actionUrl;
          link.className = "msg-action-btn";
          link.style.textDecoration = "none";
          link.textContent = meta.actionLabel + " →";
          bubble.appendChild(document.createElement("br"));
          bubble.appendChild(link);
        }

        messagesBox.appendChild(bubble);
        messagesBox.scrollTop = messagesBox.scrollHeight;
      };

      const sendPrompt = async (promptText) => {
        if (!promptText.trim()) return;
        appendMessage("user", promptText);
        userInput.value = "";

        const typingEl = document.createElement("div");
        typingEl.className = "msg-bubble msg-bot";
        typingEl.innerHTML = `<div class="typing-dots"><span></span><span></span><span></span></div>`;
        messagesBox.appendChild(typingEl);
        messagesBox.scrollTop = messagesBox.scrollHeight;

        const response = await CustomerAPI.askAiConcierge(promptText);
        typingEl.remove();
        appendMessage("bot", response.reply, response);
      };

      chatForm.addEventListener("submit", (e) => {
        e.preventDefault();
        sendPrompt(userInput.value);
      });

      document.querySelectorAll(".chip-btn").forEach((chip) => {
        chip.addEventListener("click", () => sendPrompt(chip.dataset.prompt));
      });

      appendMessage(
        "bot",
        "Halo! Saya **DORA**, asisten virtual Dormitory UPI.\nTanyakan ketersediaan kamar, tarif, atau ketik kode booking **DRM-2026-XXX**."
      );
    }
  }

  // ==========================================================================
  // PAGE 2: DEDICATED BOOKING PAGE (booking.html)
  // ==========================================================================
  function initBookingPage() {
    const form = document.getElementById("customerBookingForm");
    if (!form) return;

    const params = new URLSearchParams(window.location.search);
    const presetScheme = params.get("scheme");
    if (presetScheme === "bulanan" || presetScheme === "harian") {
      document.getElementById("custScheme").value = presetScheme;
    }

    const today = new Date().toISOString().slice(0, 10);
    const checkInInput = document.getElementById("custCheckIn");
    checkInInput.value = today;

    function updateSummary() {
      const building = document.getElementById("custBuilding").value;
      const scheme = document.getElementById("custScheme").value;
      const rooms = Math.max(1, Number(document.getElementById("custRooms").value || 1));
      const duration = Math.max(1, Number(document.getElementById("custDuration").value || 1));
      const checkIn = checkInInput.value || today;

      const rate = scheme === "bulanan" ? 1500000 : 300000;
      const unit = scheme === "bulanan" ? "Bulan" : "Malam";
      const total = rooms * duration * rate;

      document.getElementById("custDurationLabel").textContent = unit;
      document.getElementById("sumBuilding").textContent = `Dormitory ${building}`;
      document.getElementById("sumScheme").textContent = scheme === "bulanan" ? "Bulanan" : "Harian";
      document.getElementById("sumCheckIn").textContent = checkIn;
      document.getElementById("sumRooms").textContent = `${rooms} Kamar (Maks. ${rooms * 2} Tamu)`;
      document.getElementById("sumDuration").textContent = `${duration} ${unit}`;

      document.getElementById("custFormulaDisplay").textContent =
        `${rooms} kamar × ${duration} ${unit.toLowerCase()} × ${formatRupiah(rate)}`;
      document.getElementById("custTotalDisplay").textContent = formatRupiah(total);
    }

    ["custBuilding", "custScheme", "custRooms", "custDuration", "custCheckIn"].forEach((id) => {
      document.getElementById(id).addEventListener("input", updateSummary);
    });
    updateSummary();

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const submitBtn = document.getElementById("submitBookingBtn");
      submitBtn.disabled = true;
      submitBtn.textContent = "Menerbitkan Virtual Account...";

      const payload = {
        bookerName: document.getElementById("custName").value.trim(),
        programCategory: document.getElementById("custProgram").value,
        originRegion: document.getElementById("custOrigin").value.trim(),
        contactPhone: document.getElementById("custPhone").value.trim(),
        building: document.getElementById("custBuilding").value,
        scheme: document.getElementById("custScheme").value,
        roomsCount: Number(document.getElementById("custRooms").value),
        duration: Number(document.getElementById("custDuration").value),
        checkInDate: checkInInput.value,
        notes: document.getElementById("custNotes").value.trim()
      };

      const res = await CustomerAPI.createBooking(payload);
      if (res.status === 201) {
        const targetPaymentUrl = `payment.html?code=${encodeURIComponent(res.data.id)}&created=1`;
        navigateWithTransition(targetPaymentUrl, {
          eyebrow: "TERINTEGRASI VA SINTAG UPI",
          title: `Menerbitkan Invoice ${res.data.id}`,
          sub: `Menyiapkan Nomor VA SINTAG (${res.data.vaNumber}) & rincian pembayaran...`
        });
      } else {
        submitBtn.disabled = false;
        submitBtn.textContent = "Lanjut ke Pembayaran VA →";
        showToast("Terjadi kendala saat membuat reservasi.");
      }
    });
  }

  // ==========================================================================
  // PAGE 3: DEDICATED PAYMENT & STATUS PAGE (payment.html)
  // ==========================================================================
  function initPaymentPage() {
    const lookupForm = document.getElementById("lookupCodeForm");
    if (!lookupForm) return;

    const today = new Date().toISOString().slice(0, 10);
    const transferDateInput = document.getElementById("custTransferDate");
    if (transferDateInput) transferDateInput.value = today;

    const params = new URLSearchParams(window.location.search);
    const codeParam = params.get("code");
    const isCreated = params.get("created") === "1";

    if (isCreated) {
      document.getElementById("newBookingBanner")?.classList.remove("hidden");
    }

    function animateElementIn(el) {
      if (!el) return;
      el.classList.remove("panel-animate-in");
      void el.offsetWidth;
      el.classList.add("panel-animate-in");
    }

    function renderPaymentState(b) {
      activeBooking = b;
      document.getElementById("paymentEmptyState").classList.add("hidden");
      const detailGrid = document.getElementById("paymentDetailGrid");
      detailGrid.classList.remove("hidden");
      animateElementIn(detailGrid);

      // Update URL tanpa reload agar mudah dibagikan/refresh
      const newUrl = new URL(window.location.href);
      newUrl.searchParams.set("code", b.id);
      window.history.replaceState({}, "", newUrl);

      // Populate Invoice & VA details
      document.getElementById("invDisplayCode").textContent = b.id;
      document.getElementById("stVaNum").textContent = b.vaNumber;
      document.getElementById("stTotalAmount").textContent = formatRupiah(b.totalAmount);
      document.getElementById("stBookerName").textContent = b.bookerName;
      document.getElementById("stProgramText").textContent = `${b.programCategory} (${b.originRegion})`;

      const unitLabel = b.scheme === "bulanan" ? "Bulan" : "Malam";
      document.getElementById("stDurationText").textContent =
        `${b.createdAt} · ${b.roomsCount} Kamar × ${b.duration} ${unitLabel}`;
      document.getElementById("stRoomAssigned").textContent = `${b.building} · ${b.roomNumbers}`;
      document.getElementById("stProofFile").textContent = b.proofFile || "Belum diunggah";

      const badge = document.getElementById("stBadge");
      badge.textContent = b.status;
      badge.className = "badge " + getBadgeClass(b.status);

      document.getElementById("custPaidNominal").value = b.totalAmount;

      // Stepper & Right-Side State Switching
      const uploadBox = document.getElementById("uploadSectionBox");
      const verifyingBox = document.getElementById("verifyingStateBox");
      const verifiedBox = document.getElementById("verifiedStateBox");
      const stepConfirmNav = document.getElementById("stepConfirmNav");
      const stepLineConfirm = document.getElementById("stepLineConfirm");

      uploadBox.classList.add("hidden");
      verifyingBox.classList.add("hidden");
      verifiedBox.classList.add("hidden");

      if (b.status === "Terverifikasi") {
        verifiedBox.classList.remove("hidden");
        animateElementIn(verifiedBox);
        document.getElementById("verifiedRoomBanner").textContent = `${b.building} — ${b.roomNumbers}`;
        stepConfirmNav?.classList.add("active");
        stepLineConfirm?.classList.add("active");
      } else if (b.status === "Menunggu Verifikasi") {
        verifyingBox.classList.remove("hidden");
        animateElementIn(verifyingBox);
        document.getElementById("verifyingFileText").textContent = b.proofFile || "-";
        document.getElementById("verifyingBankText").textContent = `${b.senderBank || "-"} (${b.transferDate || "-"})`;
        stepConfirmNav?.classList.remove("active");
        stepLineConfirm?.classList.remove("active");
      } else {
        uploadBox.classList.remove("hidden");
        animateElementIn(uploadBox);
        stepConfirmNav?.classList.remove("active");
        stepLineConfirm?.classList.remove("active");
      }
    }

    async function loadBooking(code) {
      if (!code || !code.trim()) return;
      const res = await CustomerAPI.getBookingByCode(code);
      if (res.status === 200) {
        document.getElementById("trackBookingCode").value = res.data.id;
        renderPaymentState(res.data);
      } else {
        showToast(res.message);
      }
    }

    // Lookup form submit
    lookupForm.addEventListener("submit", (e) => {
      e.preventDefault();
      document.getElementById("newBookingBanner")?.classList.add("hidden");
      loadBooking(document.getElementById("trackBookingCode").value);
    });

    // Quick-fill test code buttons
    document.querySelectorAll(".quick-code-link").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.getElementById("newBookingBanner")?.classList.add("hidden");
        loadBooking(btn.dataset.code);
      });
    });

    // Copy VA & Nominal
    document.getElementById("copyVaBtn")?.addEventListener("click", () => {
      if (!activeBooking) return;
      navigator.clipboard?.writeText(activeBooking.vaNumber);
      showToast(`Nomor VA ${activeBooking.vaNumber} disalin.`);
    });

    document.getElementById("copyAmountBtn")?.addEventListener("click", () => {
      if (!activeBooking) return;
      navigator.clipboard?.writeText(String(activeBooking.totalAmount));
      showToast(`Nominal ${formatRupiah(activeBooking.totalAmount)} disalin.`);
    });

    // Re-upload toggle
    document.getElementById("reuploadProofBtn")?.addEventListener("click", () => {
      document.getElementById("verifyingStateBox").classList.add("hidden");
      const uploadBox = document.getElementById("uploadSectionBox");
      uploadBox.classList.remove("hidden");
      animateElementIn(uploadBox);
    });

    // File input & demo receipt
    document.getElementById("custProofFile")?.addEventListener("change", (e) => {
      const f = e.target.files[0];
      if (f) {
        demoReceiptFilename = f.name;
        document.getElementById("custUploadLabel").textContent = `Berkas dipilih: ${f.name}`;
      }
    });

    document.getElementById("demoReceiptBtn")?.addEventListener("click", () => {
      const code = activeBooking?.id || "DRM-DEMO";
      demoReceiptFilename = `bukti_va_${code.toLowerCase()}.jpg`;
      document.getElementById("custUploadLabel").textContent = `Contoh struk siap: ${demoReceiptFilename}`;
      showToast("Contoh struk transfer terpasang.");
    });

    // Submit Proof
    document.getElementById("custProofForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!activeBooking) return;

      const fileInput = document.getElementById("custProofFile");
      const fileName = fileInput.files[0]?.name || demoReceiptFilename;
      if (!fileName) {
        showToast("Silakan pilih berkas struk transfer terlebih dahulu.");
        return;
      }

      const submitBtn = document.getElementById("submitProofBtn");
      submitBtn.disabled = true;
      submitBtn.textContent = "Mengirim Bukti...";

      const res = await CustomerAPI.submitPaymentProof(activeBooking.id, {
        senderBank: document.getElementById("custBankName").value,
        transferDate: document.getElementById("custTransferDate").value,
        paidAmount: document.getElementById("custPaidNominal").value,
        proofFileName: fileName,
        proofFile: fileInput.files[0] || null
      });

      submitBtn.disabled = false;
      submitBtn.textContent = "Kirim Bukti Pembayaran";

      if (res.status === 200) {
        demoReceiptFilename = "";
        document.getElementById("newBookingBanner")?.classList.add("hidden");
        showToast("Bukti pembayaran berhasil dikirim untuk verifikasi.");
        renderPaymentState(res.data);
      } else {
        showToast(res.message);
      }
    });

    if (codeParam) {
      loadBooking(codeParam);
    }
  }

  function bootstrapCustomerPortal() {
    initLanguageSwitch();
    initPageEntranceTransition();
    initLinkInterceptors();
    initInteractiveRipples();

    try {
      initLandingPage();
    } catch (err) {
      console.error("Error initLandingPage:", err);
      document.getElementById("pagePreloader")?.classList.add("loaded");
    }
    try {
      initBookingPage();
    } catch (err) {
      console.error("Error initBookingPage:", err);
    }
    try {
      initPaymentPage();
    } catch (err) {
      console.error("Error initPaymentPage:", err);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrapCustomerPortal, { once: true });
  } else {
    bootstrapCustomerPortal();
  }
})();
