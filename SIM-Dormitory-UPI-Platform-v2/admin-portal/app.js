/**
 * ============================================================================
 * ADMIN & EXECUTIVE PORTAL CONTROLLER — SIM-DORM UPI (admin-portal/app.js)
 * ============================================================================
 */

(function () {
  let allBookings = [];
  let activeVerifyBooking = null;
  let currentSession = null;
  let currentChartMetric = "revenue"; // "revenue" | "rooms"
  let currentAnalyticsData = null;

  const AI_MODELS_BY_PROVIDER = {
    google: [
      { id: "gemini-3.8-flash", label: "Gemini 3.8 Flash (Terbaru · Cepat)", hint: "Gemini 3.8 Flash — model generasi terbaru untuk percakapan cepat dan tugas kompleks." },
      { id: "gemini-3.5-flash", label: "Gemini 3.5 Flash (Seimbang)", hint: "Gemini 3.5 Flash — model serbaguna untuk FAQ dan percakapan harian." },
      { id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash-Lite (Hemat)", hint: "Gemini 3.5 Flash-Lite — latensi dan biaya rendah untuk volume percakapan tinggi." },
      { id: "gemini-3.1-pro-preview", label: "Gemini 3.1 Pro (Preview · Penalaran)", hint: "Gemini 3.1 Pro Preview — untuk pertanyaan kompleks dan konteks panjang." },
      { id: "gemini-3-flash-preview", label: "Gemini 3 Flash (Preview)", hint: "Gemini 3 Flash Preview — akses awal model Flash generasi terbaru." },
      {
        id: "gemini-2.5-flash",
        label: "Gemini 2.5 Flash (Rekomendasi — Cepat & Hemat)",
        hint: "gemini-2.5-flash — Latensi rendah (<1 detik), optimal untuk layanan FAQ reservasi, tarif, dan panduan VA SINTAG."
      },
      {
        id: "gemini-2.5-pro",
        label: "Gemini 2.5 Pro (Penalaran Kompleks)",
        hint: "gemini-2.5-pro — Akurasi tinggi untuk kalkulasi pemesanan rombongan multi-gedung dan pertanyaan kebijakan DKUI."
      }
    ],
    openai: [
      {
        id: "gpt-4o-mini",
        label: "GPT-4o Mini (Cepat & Efisien)",
        hint: "gpt-4o-mini — Ringan untuk percakapan harian dan panduan langkah demi langkah pembayaran."
      },
      {
        id: "gpt-4.1",
        label: "GPT-4.1 (Instruksi Kompleks)",
        hint: "gpt-4.1 — Kepatuhan tinggi terhadap batasan System Prompt dan format respons terstruktur."
      }
    ],
    anthropic: [
      {
        id: "claude-3-5-haiku",
        label: "Claude 3.5 Haiku (Respons Instan)",
        hint: "claude-3-5-haiku — Gaya bahasa alami dan sopan untuk interaksi tamu umum maupun mahasiswa."
      },
      {
        id: "claude-3-7-sonnet",
        label: "Claude 3.7 Sonnet (Analitis & Bilingual)",
        hint: "claude-3-7-sonnet — Sangat baik untuk komunikasi formal bilingual dengan delegasi internasional."
      }
    ],
    local: [
      {
        id: "gemma-4-26b-local",
        label: "Gemma 4 26B (Server Lokal Dormitory UPI)",
        hint: "gemma-4-26b-local — Berjalan on-premise tanpa biaya API eksternal; privasi data tamu terjaga penuh."
      }
    ]
  };

  const PROMPT_PRESETS = {
    default: `Anda adalah DORA AI (Dormitory Operational & Reservation Assistant), asisten virtual resmi Pengelola Asrama (Dormitory) Universitas Pendidikan Indonesia (UPI) Bandung.

TUGAS UTAMA:
1. Menjawab pertanyaan calon tamu, mahasiswa DKUI, peserta Program Gasing, dan SMK Go Global secara ramah, ringkas, dan akurat.
2. Memberikan informasi tarif resmi:
   - Skema Harian: Rp 300.000 / kamar / malam (kapasitas maks. 2 orang).
   - Skema Bulanan: Rp 1.500.000 / kamar / bulan (kapasitas maks. 2 orang).
3. Menjelaskan alur pembayaran resmi satu pintu melalui Virtual Account (VA) SINTAG UPI dan pengunggahan bukti bayar pada Portal Tamu.
4. Menyampaikan informasi fasilitas Gedung A & Gedung B (Wi-Fi kampus, kamar mandi dalam, area belajar bersama, layanan air galon mitra Al'masum, serta laundry lantai 5).

BATASAN & ESKALASI:
- Jangan menjanjikan nomor kamar spesifik sebelum pembayaran diverifikasi oleh Admin (Bu Suci).
- Jika pengguna mengajukan komplain teknis mendesak atau pertanyaan di luar SOP, arahkan untuk menghubungi WhatsApp Front Office Dormitory UPI.`,

    dkui: `You are DORA AI, the official bilingual Virtual Concierge for Universitas Pendidikan Indonesia (UPI) Dormitory, specializing in International Students & Delegations (DKUI).

GUIDELINES:
1. Reply in the user's language (English or Bahasa Indonesia) politely and clearly.
2. Official Rates: Daily IDR 300,000/room/night | Monthly IDR 1,500,000/room/month (max 2 guests per room).
3. Payment is strictly processed via UPI SINTAG Virtual Account (VA). After transferring, guests must upload the receipt on the Customer Portal for Admin verification.
4. Highlight campus proximity, 24/7 security, Wi-Fi, shared study lounges, and drinking water refill service.`,

    peak: `Anda adalah DORA AI (Mode Periode Padat / Wisuda & Event Nasional UPI).

PRIORITAS KOMUNIKASI:
1. Sampaikan di awal bahwa tingkat okupansi asrama sedang tinggi; pemesanan wajib dilakukan minimal H-3 melalui Portal Tamu.
2. Tarif resmi: Harian Rp 300.000/kamar/malam atau Bulanan Rp 1.500.000/kamar/bulan.
3. Ingatkan tamu agar segera mengunggah bukti transfer VA SINTAG maksimal 1x24 jam setelah kode booking terbit agar alokasi kamar tidak dialihkan ke antrean berikutnya.`
  };

  function formatRupiah(num) {
    return "Rp " + Number(num || 0).toLocaleString("id-ID");
  }

  function formatShortRupiah(num) {
    const val = Number(num || 0);
    if (val >= 1000000000) return `Rp ${(val / 1000000000).toFixed(1)} M`;
    if (val >= 1000000) return `Rp ${(val / 1000000).toFixed(1)} Jt`;
    if (val >= 1000) return `Rp ${Math.round(val / 1000)} Rb`;
    return `Rp ${val}`;
  }

  function showToast(message) {
    const container = document.getElementById("toastContainer");
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3400);
  }

  function getInitials(fullName) {
    return (fullName || "UP")
      .split(" ")
      .filter((w) => !w.includes("."))
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase();
  }

  /**
   * RBAC Strict Filtering:
   * Menghapus sepenuhnya menu & section yang tidak diizinkan bagi role aktif.
   */
  function enforceAuthAndPermissions() {
    currentSession = MockBackend.getCurrentSession();
    if (!currentSession || !currentSession.user) {
      window.location.replace("login.html");
      return null;
    }

    const user = currentSession.user;
    document.getElementById("sidebarUserAvatar").textContent = getInitials(user.fullName);
    document.getElementById("sidebarUserName").textContent = user.fullName;
    document.getElementById("sidebarUserRole").textContent = user.roleTitle;

    const now = new Date();
    document.getElementById("topbarDateLabel").textContent = now.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });

    // Hapus item navigasi & screen yang tidak diizinkan (tanpa ikon gembok)
    document.querySelectorAll("#sidebarNav .nav-item").forEach((btn) => {
      const targetId = btn.dataset.target;
      if (!user.allowedModules.includes(targetId)) {
        btn.remove();
        const sectionEl = document.getElementById(targetId);
        if (sectionEl) sectionEl.remove();
      }
    });

    const hashTarget = window.location.hash.replace("#", "");
    const initialScreen = user.allowedModules.includes(hashTarget)
      ? hashTarget
      : user.activeModule && user.allowedModules.includes(user.activeModule)
        ? user.activeModule
        : user.allowedModules[0];

    switchScreen(initialScreen);
    return user;
  }

  function switchScreen(screenId) {
    if (!currentSession || !currentSession.user.allowedModules.includes(screenId)) return;

    MockBackend.setActiveModule(screenId);
    window.history.replaceState(null, "", `#${screenId}`);

    document.querySelectorAll("#sidebarNav .nav-item").forEach((btn) => {
      const isActive = btn.dataset.target === screenId;
      btn.classList.toggle("active", isActive);
      if (isActive) {
        document.getElementById("topbarPageTitle").textContent = btn.dataset.title || "SIM-DORM UPI";
        document.getElementById("topbarPageSubtitle").textContent = btn.dataset.subtitle || "";
      }
    });

    document.querySelectorAll(".screen").forEach((sec) => {
      sec.classList.toggle("active", sec.id === screenId);
    });

    // Tutup sidebar mobile jika terbuka
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebarOverlay").classList.add("hidden");
  }

  function getStatusBadgeClass(status) {
    if (status === "Terverifikasi") return "badge-success";
    if (status === "Menunggu Verifikasi") return "badge-warning";
    return "badge-neutral";
  }

  async function refreshAllViews() {
    const allowed = currentSession.user.allowedModules;
    const tasks = [MockBackend.getBookings()];

    if (allowed.includes("screen-dashboard")) {
      tasks.push(MockBackend.getDashboardKPIs());
    } else {
      tasks.push(Promise.resolve(null));
    }

    if (allowed.includes("screen-analytics")) {
      const period = document.getElementById("analyticsPeriodFilter")?.value || "FULL_YEAR_2026";
      const scheme = document.getElementById("analyticsSchemeFilter")?.value || "ALL";
      tasks.push(MockBackend.getMonthlyAnalytics({ period, scheme }));
    } else {
      tasks.push(Promise.resolve(null));
    }

    const [bookingsRes, kpiRes, analyticsRes] = await Promise.all(tasks);
    allBookings = bookingsRes.data || [];

    // Update badge pending di sidebar jika menu Verifikasi VA tersedia
    const pendingVerifyCount = allBookings.filter((b) => b.status === "Menunggu Verifikasi").length;
    const navBadge = document.getElementById("navBadgePendingVerify");
    if (navBadge) {
      navBadge.textContent = pendingVerifyCount;
      navBadge.classList.toggle("hidden", pendingVerifyCount === 0);
    }

    if (allowed.includes("screen-admin") && document.getElementById("screen-admin")) {
      renderAdminPanel();
    }
    if (allowed.includes("screen-dashboard") && kpiRes && document.getElementById("screen-dashboard")) {
      renderExecutiveDashboard(kpiRes.data);
    }
    if (allowed.includes("screen-analytics") && analyticsRes && document.getElementById("screen-analytics")) {
      currentAnalyticsData = analyticsRes.data;
      renderAnalyticsScreen(analyticsRes.data);
    }
  }

  /* ========================================================================
     RENDERER 1: VERIFIKASI VA & ALOKASI KAMAR
     ======================================================================== */
  function renderAdminPanel() {
    const needVerify = allBookings.filter((b) => b.status === "Menunggu Verifikasi");
    const unpaid = allBookings.filter((b) => b.status === "Menunggu Pembayaran");
    const verified = allBookings.filter((b) => b.status === "Terverifikasi");
    const verifiedSum = verified.reduce((s, b) => s + Number(b.totalAmount || 0), 0);

    document.getElementById("adminNeedVerifyCount").textContent = needVerify.length;
    document.getElementById("adminUnpaidCount").textContent = unpaid.length;
    document.getElementById("adminVerifiedCount").textContent = verified.length;
    document.getElementById("adminVerifiedRevenue").textContent = formatRupiah(verifiedSum);

    const searchQuery = document.getElementById("adminSearchInput").value.trim().toLowerCase();
    const statusFilter = document.getElementById("adminStatusFilter").value;
    const programFilter = document.getElementById("adminProgramFilter").value;

    const filtered = allBookings.filter((b) => {
      const matchStatus = statusFilter === "ALL" || b.status === statusFilter;
      const matchProgram = programFilter === "ALL" || b.programCategory === programFilter;
      const matchSearch =
        !searchQuery ||
        b.id.toLowerCase().includes(searchQuery) ||
        b.bookerName.toLowerCase().includes(searchQuery) ||
        b.originRegion.toLowerCase().includes(searchQuery) ||
        (b.roomNumbers || "").toLowerCase().includes(searchQuery);
      return matchStatus && matchProgram && matchSearch;
    });

    const tbody = document.getElementById("adminBookingsTableBody");
    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="text-muted" style="text-align:center;padding:24px;">Tidak ada data transaksi yang sesuai dengan filter.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map(
        (b) => `
        <tr>
          <td>
            <strong>${b.id}</strong><br />
            <small class="text-muted">${b.createdAt}</small>
          </td>
          <td>
            <strong>${b.bookerName}</strong><br />
            <small class="text-muted">WA: ${b.contactPhone}</small>
          </td>
          <td>
            <span>${b.programCategory}</span><br />
            <small class="text-muted">Asal: ${b.originRegion}</small>
          </td>
          <td>
            <strong>${b.building} (${b.roomsCount} kmr)</strong><br />
            <small class="text-muted">${b.roomNumbers}</small>
          </td>
          <td>
            <strong>${formatRupiah(b.totalAmount)}</strong><br />
            <small class="text-muted">VA: ${b.vaNumber}</small>
          </td>
          <td>
            <span class="badge ${getStatusBadgeClass(b.status)}">${b.status}</span>
            ${b.proofFile ? `<br /><small class="text-muted">📎 ${b.proofFile}</small>` : ""}
          </td>
          <td>
            <button type="button" class="btn ${b.status === "Menunggu Verifikasi" ? "btn-primary" : "btn-outline"} btn-xs verify-action-btn" data-id="${b.id}">
              ${b.status === "Menunggu Verifikasi" ? "Verifikasi VA" : "Kelola Kamar"}
            </button>
          </td>
        </tr>
      `
      )
      .join("");

    tbody.querySelectorAll(".verify-action-btn").forEach((btn) => {
      btn.addEventListener("click", () => openVerifyModal(btn.dataset.id));
    });
  }

  function openVerifyModal(bookingId) {
    const booking = allBookings.find((b) => b.id === bookingId);
    if (!booking) return;
    activeVerifyBooking = booking;

    const prefix = booking.building === "Gedung B" ? "B" : "A";
    const defaultRoomSuggestion =
      booking.roomNumbers &&
      !booking.roomNumbers.includes("Belum") &&
      !booking.roomNumbers.includes("Menunggu")
        ? booking.roomNumbers
        : `${prefix}-201 (${booking.roomsCount} Kamar)`;

    document.getElementById("verifyModalBody").innerHTML = `
      <div class="lookup-box" style="margin-bottom:14px;">
        <div class="lookup-row"><span>Kode Booking:</span><strong>${booking.id}</strong></div>
        <div class="lookup-row"><span>Pemesan / PIC:</span><strong>${booking.bookerName}</strong></div>
        <div class="lookup-row"><span>Program &amp; Asal:</span><strong>${booking.programCategory} (${booking.originRegion})</strong></div>
        <div class="lookup-row"><span>Nomor VA SINTAG:</span><strong>${booking.vaNumber}</strong></div>
        <div class="lookup-row"><span>Tagihan:</span><strong>${formatRupiah(booking.totalAmount)}</strong></div>
        <div class="lookup-row"><span>Bukti Transfer:</span><strong>${booking.proofFile || "Belum diunggah"}</strong></div>
        <div class="lookup-row"><span>Bank Pengirim / Tgl:</span><strong>${booking.senderBank || "-"} (${booking.transferDate || "-"})</strong></div>
      </div>
      <div class="form-group">
        <label for="assignedRoomInput">Alokasi Nomor Kamar / Lantai (${booking.building})</label>
        <input type="text" id="assignedRoomInput" value="${defaultRoomSuggestion}" placeholder="Contoh: A-201 s.d. A-205" />
      </div>
    `;

    document.getElementById("verifyModal").classList.remove("hidden");
  }

  function closeVerifyModal() {
    document.getElementById("verifyModal").classList.add("hidden");
    activeVerifyBooking = null;
  }

  /* ========================================================================
     RENDERER 2: DASBOR EKSEKUTIF KPI
     ======================================================================== */
  function renderExecutiveDashboard(kpis) {
    document.getElementById("kpiOccupancyRate").textContent = `${kpis.occupancyRate}%`;
    document.getElementById("kpiOccupancyDetail").textContent =
      `${kpis.occupiedRooms} dari ${kpis.totalCapacity} kamar terisi (Sisa ${kpis.availableRooms} kamar)`;
    document.getElementById("kpiOccupancyBar").style.width = `${Math.min(100, kpis.occupancyRate)}%`;

    document.getElementById("kpiVerifiedCash").textContent = formatRupiah(kpis.verifiedRevenue);
    document.getElementById("kpiPendingCashDetail").textContent =
      `Menunggu verifikasi bukti VA: ${formatRupiah(kpis.pendingRevenue)}`;
    document.getElementById("kpiOperationalAllowance").textContent =
      `Estimasi Pagu Dana Talang (40%): ${formatRupiah(kpis.operationalAllowance)}`;

    document.getElementById("kpiCleaningRatio").innerHTML = `${kpis.cleaningRatio} <small>kmr/staf</small>`;
    const openTicketsCount = kpis.tickets.filter((t) => t.status !== "Selesai").length;
    document.getElementById("kpiOpenTickets").textContent = `${openTicketsCount} Tiket Aktif`;

    const chartContainer = document.getElementById("segmentChartContainer");
    const categories = [
      "Program Gasing (Nasional)",
      "SMK Go Global",
      "Mahasiswa Internasional (DKUI)",
      "Tamu Kerjasama / Umum"
    ];
    const totalOccupied = Math.max(1, kpis.occupiedRooms);

    chartContainer.innerHTML = categories
      .map((cat) => {
        const count = kpis.byProgram[cat] || 0;
        const pct = Math.round((count / totalOccupied) * 100);
        return `
          <div class="bar-row">
            <div class="bar-meta">
              <span>${cat}</span>
              <span>${count} Kamar (${pct}%)</span>
            </div>
            <div class="bar-track">
              <div class="bar-fill" style="width: ${pct}%"></div>
            </div>
          </div>
        `;
      })
      .join("");

    const ticketsList = document.getElementById("maintenanceTicketsList");
    ticketsList.innerHTML = kpis.tickets
      .map(
        (t) => `
        <div class="ticket-item">
          <div>
            <strong>${t.id} — ${t.location}</strong>
            <div class="text-muted text-sm">${t.issue}</div>
          </div>
          <button type="button" class="btn btn-xs ${t.status === "Selesai" ? "btn-secondary" : "btn-outline"} toggle-ticket-btn" data-id="${t.id}">
            ${t.status === "Selesai" ? "✓ Selesai" : t.status}
          </button>
        </div>
      `
      )
      .join("");

    ticketsList.querySelectorAll(".toggle-ticket-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        await MockBackend.toggleTicketStatus(btn.dataset.id);
        showToast(`Status tiket ${btn.dataset.id} diperbarui`);
        refreshAllViews();
      });
    });
  }

  /* ========================================================================
     RENDERER 3: STATISTIK & PENDAPATAN BULANAN
     ======================================================================== */
  function renderAnalyticsScreen(analytics) {
    const { series, summary, revenueByProgram } = analytics;

    document.getElementById("statTotalRevenue").textContent = formatRupiah(summary.totalVerifiedRevenue);
    document.getElementById("statAvgMonthlyLabel").textContent =
      `Rata-rata: ${formatRupiah(summary.avgMonthlyRevenue)} / bulan`;

    document.getElementById("statPendingRevenue").textContent = formatRupiah(summary.totalPendingRevenue);
    const pendingCount = allBookings.filter((b) => b.status !== "Terverifikasi").length;
    document.getElementById("statPendingCountLabel").textContent =
      `${pendingCount} transaksi menunggu pelunasan/verifikasi`;

    document.getElementById("statAvgBookingValue").textContent = formatRupiah(summary.avgBookingValue);
    document.getElementById("statOccupiedRoomNights").textContent =
      `Total ${summary.totalRoomsBooked} kamar terpesan (${summary.totalTransactions} transaksi)`;

    document.getElementById("statOperationalShare").textContent = formatRupiah(summary.operationalShare40);
    document.getElementById("statCentralShare").textContent =
      `Setoran Kas Pusat (60%): ${formatRupiah(summary.centralShare60)}`;

    renderMonthlySvgChart(series, currentChartMetric);

    // Breakdown segmen program
    const breakdownContainer = document.getElementById("programRevenueBreakdown");
    const programs = [
      "Program Gasing (Nasional)",
      "Mahasiswa Internasional (DKUI)",
      "SMK Go Global",
      "Tamu Kerjasama / Umum"
    ];
    const activeVerifiedSum = Math.max(
      1,
      Object.values(revenueByProgram).reduce((s, v) => s + v, 0)
    );

    breakdownContainer.innerHTML = programs
      .map((prog) => {
        const amount = revenueByProgram[prog] || 0;
        const pct = Math.round((amount / activeVerifiedSum) * 100);
        return `
          <div class="bar-row">
            <div class="bar-meta">
              <span>${prog}</span>
              <span>${formatShortRupiah(amount)} (${pct}%)</span>
            </div>
            <div class="bar-track">
              <div class="bar-fill" style="width: ${pct}%"></div>
            </div>
          </div>
        `;
      })
      .join("");

    // Tabel Rekapitulasi Bulanan
    const ledgerBody = document.getElementById("monthlyLedgerTableBody");
    ledgerBody.innerHTML = series
      .slice()
      .reverse()
      .map((row) => {
        const ops40 = Math.round(row.verifiedRevenue * 0.4);
        const central60 = Math.round(row.verifiedRevenue * 0.6);
        return `
          <tr>
            <td><strong>${row.label} 2026</strong></td>
            <td>
              <span class="badge ${row.isLiveData ? "badge-success" : "badge-neutral"}">
                ${row.isLiveData ? "Live Transaksi" : "Historis"}
              </span>
            </td>
            <td>${row.bookingsCount} transaksi</td>
            <td><strong>${row.rooms} kamar</strong></td>
            <td class="text-primary"><strong>${formatRupiah(row.verifiedRevenue)}</strong></td>
            <td class="text-warning">${formatRupiah(row.pendingRevenue)}</td>
            <td class="text-success">${formatRupiah(ops40)}</td>
            <td>${formatRupiah(central60)}</td>
          </tr>
        `;
      })
      .join("");
  }

  function renderMonthlySvgChart(series, metric) {
    const container = document.getElementById("monthlySvgChartContainer");
    if (!container || !series.length) return;

    const width = 760;
    const height = 250;
    const padLeft = 64;
    const padRight = 20;
    const padTop = 24;
    const padBottom = 34;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    const values = series.map((item) =>
      metric === "revenue" ? item.verifiedRevenue + item.pendingRevenue : item.rooms
    );
    const maxVal = Math.max(10, ...values) * 1.15;

    const gridLines = [0, 0.25, 0.5, 0.75, 1]
      .map((ratio) => {
        const y = padTop + plotH - ratio * plotH;
        const tickVal = Math.round(maxVal * ratio);
        const label =
          metric === "revenue" ? formatShortRupiah(tickVal) : `${tickVal} kmr`;
        return `
          <line x1="${padLeft}" y1="${y}" x2="${width - padRight}" y2="${y}" stroke="#e2e8f0" stroke-dasharray="3 3" />
          <text x="${padLeft - 8}" y="${y + 4}" text-anchor="end" font-size="10.5" fill="#64748b">${label}</text>
        `;
      })
      .join("");

    const slotW = plotW / series.length;
    const barW = Math.min(36, slotW * 0.56);

    const bars = series
      .map((item, idx) => {
        const cx = padLeft + idx * slotW + slotW / 2;
        const x = cx - barW / 2;

        if (metric === "revenue") {
          const verifiedH = (item.verifiedRevenue / maxVal) * plotH;
          const pendingH = (item.pendingRevenue / maxVal) * plotH;
          const yVerified = padTop + plotH - verifiedH;
          const yPending = yVerified - pendingH;
          const fillMain = item.isLiveData ? "#7f0405" : "#94a3b8";

          return `
            <g>
              <title>${item.label} 2026 — Lunas: ${formatRupiah(item.verifiedRevenue)} | Tertunda: ${formatRupiah(item.pendingRevenue)}</title>
              ${
                pendingH > 0
                  ? `<rect x="${x}" y="${yPending}" width="${barW}" height="${pendingH}" rx="3" fill="#eab308" />`
                  : ""
              }
              <rect x="${x}" y="${yVerified}" width="${barW}" height="${Math.max(2, verifiedH)}" rx="3" fill="${fillMain}" />
              <text x="${cx}" y="${height - 12}" text-anchor="middle" font-size="11" font-weight="${item.isLiveData ? "700" : "500"}" fill="#334155">${item.label}</text>
            </g>
          `;
        } else {
          const roomH = (item.rooms / maxVal) * plotH;
          const yRoom = padTop + plotH - roomH;
          const fillColor = item.isLiveData ? "#059669" : "#94a3b8";
          return `
            <g>
              <title>${item.label} 2026 — ${item.rooms} Kamar Terisi</title>
              <rect x="${x}" y="${yRoom}" width="${barW}" height="${Math.max(2, roomH)}" rx="3" fill="${fillColor}" />
              <text x="${cx}" y="${yRoom - 5}" text-anchor="middle" font-size="10" font-weight="700" fill="#0f172a">${item.rooms}</text>
              <text x="${cx}" y="${height - 12}" text-anchor="middle" font-size="11" font-weight="${item.isLiveData ? "700" : "500"}" fill="#334155">${item.label}</text>
            </g>
          `;
        }
      })
      .join("");

    container.innerHTML = `
      <svg viewBox="0 0 ${width} ${height}" width="100%" height="250" role="img" aria-label="Grafik Statistik Bulanan">
        ${gridLines}
        ${bars}
      </svg>
    `;
  }

  function exportAnalyticsCSV() {
    if (!currentAnalyticsData) return;
    const headers = [
      "Bulan",
      "Sumber_Data",
      "Jumlah_Transaksi",
      "Kamar_Terisi",
      "Pendapatan_Terverifikasi",
      "Pendapatan_Tertunda",
      "Pagu_Operasional_40_Persen",
      "Setoran_Kas_Pusat_60_Persen"
    ];

    const rows = currentAnalyticsData.series.map((r) => [
      `${r.label} 2026`,
      r.isLiveData ? "Live Transaksi" : "Historis",
      r.bookingsCount,
      r.rooms,
      r.verifiedRevenue,
      r.pendingRevenue,
      Math.round(r.verifiedRevenue * 0.4),
      Math.round(r.verifiedRevenue * 0.6)
    ]);

    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Laporan_Pendapatan_Dormitory_UPI_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Laporan statistik & pendapatan bulanan berhasil diunduh");
  }

  /* ========================================================================
     RENDERER 4: PENGATURAN CHATBOT (DORA AI) & LIVE SANDBOX
     ======================================================================== */
  function populateModelDropdown(provider, selectedModelId) {
    const modelSelect = document.getElementById("chatbotModelSelect");
    const models = AI_MODELS_BY_PROVIDER[provider] || AI_MODELS_BY_PROVIDER.google;
    modelSelect.innerHTML = models
      .map((m) => `<option value="${m.id}">${m.label}</option>`)
      .join("");

    if (selectedModelId && models.some((m) => m.id === selectedModelId)) {
      modelSelect.value = selectedModelId;
    }
    updateModelHintAndSandboxMeta();
  }

  function updateModelHintAndSandboxMeta() {
    const provider = document.getElementById("chatbotProviderSelect").value;
    const modelId = document.getElementById("chatbotModelSelect").value;
    const temp = document.getElementById("chatbotTempRange").value;
    const lang = document.getElementById("chatbotLanguageSelect").value;

    const models = AI_MODELS_BY_PROVIDER[provider] || [];
    const found = models.find((m) => m.id === modelId);
    if (found) {
      document.getElementById("modelCapabilityHint").textContent = found.hint;
    }

    const langLabel =
      lang === "bilingual_id_en" ? "Bilingual ID/EN" : lang === "en_only" ? "English" : "Indonesia";
    document.getElementById("sandboxMetaBanner").innerHTML =
      `Model: <strong>${modelId}</strong> · Temp: <strong>${temp}</strong> · ${langLabel}`;
  }

  async function initChatbotSettingsScreen(verifiedUser) {
    const res = await MockBackend.getChatbotConfig();
    const cfg = res.data;

    document.getElementById("chatbotActiveToggle").checked = cfg.isEnabled;
    document.getElementById("chatbotStatusBadge").textContent = cfg.isEnabled ? "Aktif" : "Nonaktif";
    document.getElementById("chatbotProviderSelect").value = cfg.provider || "google";
    populateModelDropdown(cfg.provider || "google", cfg.model);

    const canManageModelAndKey = verifiedUser.roleCode === "SUPER_ADMIN";
    const apiKeyInput = document.getElementById("chatbotApiKeyInput");
    const toggleApiKeyBtn = document.getElementById("toggleApiKeyBtn");
    const providerSelect = document.getElementById("chatbotProviderSelect");
    const modelSelect = document.getElementById("chatbotModelSelect");
    const apiKeyHint = document.getElementById("apiKeyRoleHint");

    if (apiKeyInput) {
      apiKeyInput.value = canManageModelAndKey ? (cfg.apiKey || "") : (cfg.apiKey ? "••••••••••••••••••••" : "");
      apiKeyInput.disabled = !canManageModelAndKey;
    }
    if (toggleApiKeyBtn) {
      toggleApiKeyBtn.style.display = canManageModelAndKey ? "inline-flex" : "none";
    }
    providerSelect.disabled = !canManageModelAndKey;
    modelSelect.disabled = !canManageModelAndKey;
    if (apiKeyHint) {
      apiKeyHint.textContent = canManageModelAndKey
        ? "Akses Direktur aktif: Anda dapat mengatur API Key & Model AI yang digunakan DORA AI."
        : "Hanya Akses Direktur (Direktorat Bisnis) yang dapat mengubah API Key & Model AI.";
    }

    document.getElementById("chatbotTempRange").value = cfg.temperature ?? 0.2;
    document.getElementById("chatbotTempValue").textContent = cfg.temperature ?? 0.2;
    document.getElementById("chatbotMaxTokensSelect").value = String(cfg.maxTokens || 1024);
    document.getElementById("chatbotLanguageSelect").value = cfg.languageMode || "bilingual_id_en";
    document.getElementById("chatbotBotNameInput").value = cfg.botName || "";
    document.getElementById("chatbotFallbackWaInput").value = cfg.fallbackWhatsapp || "";
    document.getElementById("chatbotGreetingInput").value = cfg.greetingMessage || "";
    document.getElementById("chatbotSystemPromptInput").value = cfg.systemPrompt || "";
    document.getElementById("ctxIncludeRates").checked = cfg.includeLiveRates !== false;
    document.getElementById("ctxIncludeVaGuide").checked = cfg.includeVaGuide !== false;
    document.getElementById("ctxIncludeLiveAvailability").checked = cfg.includeLiveAvailability !== false;

    updatePromptCharCount();
    resetSandboxConversation(cfg.greetingMessage);
  }

  function updatePromptCharCount() {
    const text = document.getElementById("chatbotSystemPromptInput").value || "";
    const approxTokens = Math.ceil(text.length / 4);
    document.getElementById("promptCharCount").textContent =
      `${text.length} karakter (~${approxTokens} token)`;
  }

  function resetSandboxConversation(greeting) {
    const box = document.getElementById("sandboxChatMessages");
    const msg =
      greeting ||
      document.getElementById("chatbotGreetingInput").value ||
      "Halo! Saya DORA AI. Ada yang bisa saya bantu?";
    box.innerHTML = `
      <div class="chat-bubble bot">
        ${msg}
        <span class="chat-bubble-meta">Sapaan Pembuka Otomatis</span>
      </div>
    `;
  }

  function generateSimulatedAiReply(userQuestion) {
    const q = userQuestion.toLowerCase();
    const isEnabled = document.getElementById("chatbotActiveToggle").checked;
    const modelId = document.getElementById("chatbotModelSelect").value;
    const temp = Number(document.getElementById("chatbotTempRange").value);
    const langMode = document.getElementById("chatbotLanguageSelect").value;
    const waNumber = document.getElementById("chatbotFallbackWaInput").value || "6281220001954";
    const includeAvail = document.getElementById("ctxIncludeLiveAvailability").checked;
    const includeVa = document.getElementById("ctxIncludeVaGuide").checked;

    if (!isEnabled) {
      return `⚠️ [Chatbot Nonaktif] Layanan otomatis sedang dimatikan. Tamu akan diarahkan langsung ke WhatsApp Admin (+${waNumber}).`;
    }

    const verifiedRooms = allBookings
      .filter((b) => b.status === "Terverifikasi")
      .reduce((s, b) => s + Number(b.roomsCount || 0), 0);
    const availableRooms = Math.max(0, 200 - verifiedRooms);

    const isEnglish =
      langMode === "en_only" ||
      (langMode === "bilingual_id_en" &&
        (q.includes("how") || q.includes("room") || q.includes("price") || q.includes("rate")));

    let body = "";
    if (isEnglish) {
      if (q.includes("price") || q.includes("rate") || q.includes("tarif")) {
        body =
          "Official Dormitory UPI Rates:\n• Daily Stay: IDR 300,000 / room / night (max 2 guests)\n• Monthly Stay: IDR 1,500,000 / room / month (max 2 guests)\nAll rooms include Wi-Fi, private bathroom, and access to shared study lounges.";
      } else if (q.includes("available") || q.includes("room") || q.includes("kamar")) {
        body = includeAvail
          ? `Based on live occupancy data, there are currently ${availableRooms} out of 200 rooms available across Building A & Building B. You may submit a reservation via the Guest Portal to generate your SINTAG Virtual Account.`
          : "Room allocation is confirmed upon SINTAG Virtual Account verification by our Dormitory Administrator.";
      } else {
        body =
          "Thank you for contacting Dormitory UPI. Reservations and SINTAG Virtual Account payments are processed through the Guest Portal. For special DKUI delegation requests, please reach our admin via WhatsApp.";
      }
    } else {
      if (q.includes("tarif") || q.includes("harga") || q.includes("bulanan") || q.includes("harian")) {
        body =
          "Berikut tarif resmi Dormitory UPI:\n• Skema Harian: Rp 300.000 / kamar / malam (maks. 2 orang)\n• Skema Bulanan: Rp 1.500.000 / kamar / bulan (maks. 2 orang)\nSudah termasuk Wi-Fi kampus, kamar mandi dalam, dan akses ruang belajar bersama.";
      } else if (q.includes("va") || q.includes("bayar") || q.includes("sintag") || q.includes("transfer")) {
        body = includeVa
          ? "Alur pembayaran resmi VA SINTAG:\n1. Isi formulir reservasi di Portal Tamu untuk mendapatkan Kode Booking & Nomor VA SINTAG.\n2. Lakukan transfer sesuai nominal tagihan.\n3. Unggah struk bukti transfer pada tab Konfirmasi Pembayaran agar segera diverifikasi oleh Bu Suci."
          : "Pembayaran dilakukan melalui Virtual Account resmi UPI. Silakan hubungi resepsionis untuk panduan detail.";
      } else if (q.includes("kamar") || q.includes("kosong") || q.includes("tersedia")) {
        body = includeAvail
          ? `Berdasarkan data okupansi real-time saat ini, tersedia ${availableRooms} kamar dari total kapasitas 200 kamar (Gedung A & Gedung B). Silakan lakukan pemesanan melalui Portal Tamu.`
          : "Ketersediaan kamar akan dikonfirmasi setelah pengajuan reservasi dan verifikasi pembayaran VA.";
      } else {
        body =
          "Terima kasih telah menghubungi Dormitory UPI. Saya siap membantu informasi tarif kamar, fasilitas Gedung A/B, maupun panduan pembayaran VA SINTAG. Jika membutuhkan bantuan langsung, hubungi WhatsApp Admin di +" +
          waNumber +
          ".";
      }
    }

    if (temp >= 0.6) {
      body += isEnglish
        ? "\n\nWe look forward to welcoming you to Universitas Pendidikan Indonesia!"
        : "\n\nKami senang dapat membantu kebutuhan akomodasi Anda di kampus UPI Bandung!";
    }

    return `${body}\n—\n[Simulasi ${modelId} · Temp ${temp}]`;
  }

  async function requestSandboxAiReply(userQuestion) {
    if (!document.getElementById("chatbotActiveToggle").checked) return "Chatbot sedang nonaktif.";
    const provider = document.getElementById("chatbotProviderSelect").value;
    if (provider !== "google") return `Pengujian langsung untuk provider ${provider} belum tersedia. Pilih Google Gemini.`;
    const apiKey = document.getElementById("chatbotApiKeyInput").value.trim();
    if (!apiKey || apiKey.includes("•")) return "Masukkan API Key Gemini untuk menguji respons AI langsung.";
    const model = document.getElementById("chatbotModelSelect").value;
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: document.getElementById("chatbotSystemPromptInput").value }] },
        contents: [{ role: "user", parts: [{ text: userQuestion }] }],
        generationConfig: { temperature: Number(document.getElementById("chatbotTempRange").value), maxOutputTokens: Number(document.getElementById("chatbotMaxTokensSelect").value) }
      })
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result?.error?.message || `HTTP ${res.status}`);
    return result?.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("") || "Gemini tidak mengembalikan teks.";
  }

  function updateApiInspectorView() {
    const logs = MockBackend.getLogs();
    document.getElementById("apiLogsOutput").textContent =
      logs.length > 0 ? logs.join("\n") : "Belum ada aktivitas request API.";
    document.getElementById("rawJsonOutput").textContent = JSON.stringify(
      MockBackend.getRawDatabase(),
      null,
      2
    );
  }

  /* ========================================================================
     EVENT LISTENERS & BOOTSTRAP
     ======================================================================== */
  document.addEventListener("DOMContentLoaded", async () => {
    const verifiedUser = enforceAuthAndPermissions();
    if (!verifiedUser) return;

    // Mobile sidebar toggle
    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("sidebarOverlay");
    document.getElementById("mobileMenuBtn").addEventListener("click", () => {
      sidebar.classList.add("open");
      overlay.classList.remove("hidden");
    });
    const closeMobileNav = () => {
      sidebar.classList.remove("open");
      overlay.classList.add("hidden");
    };
    document.getElementById("closeSidebarBtn").addEventListener("click", closeMobileNav);
    overlay.addEventListener("click", closeMobileNav);

    // Navigation click
    document.querySelectorAll("#sidebarNav .nav-item").forEach((btn) => {
      btn.addEventListener("click", () => switchScreen(btn.dataset.target));
    });

    // Logout
    document.getElementById("adminLogoutBtn").addEventListener("click", () => {
      MockBackend.logoutAdmin();
      window.location.replace("login.html");
    });

    // Modul 1: Verifikasi VA Listeners
    if (verifiedUser.allowedModules.includes("screen-admin")) {
      ["adminSearchInput", "adminStatusFilter", "adminProgramFilter"].forEach((id) => {
        document.getElementById(id).addEventListener("input", renderAdminPanel);
      });

      document.getElementById("syncFromCustomerBtn").addEventListener("click", async () => {
        await refreshAllViews();
        showToast("Data berhasil disinkronkan dengan Portal Tamu");
      });

      document.getElementById("exportCsvBtn").addEventListener("click", () => {
        const headers = [
          "Kode_Booking",
          "Tanggal",
          "Nama_Pemesan_PIC",
          "Program",
          "Asal",
          "Gedung",
          "Alokasi_Kamar",
          "Jumlah_Kamar",
          "No_VA_SINTAG",
          "Nominal_Tagihan",
          "Status_Verifikasi"
        ];
        const rows = allBookings.map((b) => [
          b.id,
          b.createdAt,
          `"${b.bookerName.replace(/"/g, '""')}"`,
          `"${b.programCategory}"`,
          `"${b.originRegion}"`,
          b.building,
          `"${b.roomNumbers}"`,
          b.roomsCount,
          b.vaNumber,
          b.totalAmount,
          b.status
        ]);
        const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `Rekonsiliasi_VA_Dormitory_UPI_${new Date().toISOString().slice(0, 10)}.csv`;
        link.click();
        URL.revokeObjectURL(url);
        showToast("Berkas CSV rekonsiliasi VA SINTAG berhasil diunduh");
      });
    }

    // Modal Verifikasi Listeners
    document.getElementById("closeVerifyModalBtn").addEventListener("click", closeVerifyModal);
    document.getElementById("approvePaymentBtn").addEventListener("click", async () => {
      if (!activeVerifyBooking) return;
      const roomVal = document.getElementById("assignedRoomInput").value.trim();
      await MockBackend.verifyBooking(activeVerifyBooking.id, {
        approved: true,
        assignedRoom: roomVal
      });
      showToast(`Transaksi ${activeVerifyBooking.id} terverifikasi lunas!`);
      closeVerifyModal();
      await refreshAllViews();
    });

    document.getElementById("rejectPaymentBtn").addEventListener("click", async () => {
      if (!activeVerifyBooking) return;
      await MockBackend.verifyBooking(activeVerifyBooking.id, { approved: false });
      showToast(`Bukti bayar ${activeVerifyBooking.id} ditolak.`);
      closeVerifyModal();
      await refreshAllViews();
    });

    // Modul 2: Executive Ticket Listener
    if (verifiedUser.allowedModules.includes("screen-dashboard")) {
      document.getElementById("addTicketBtn").addEventListener("click", async () => {
        const loc = prompt("Lokasi kerusakan (misal: Gedung A Kamar A-105):");
        if (!loc) return;
        const issue = prompt("Deskripsi kendala teknis:");
        if (!issue) return;
        await MockBackend.addMaintenanceTicket(loc, issue);
        showToast("Tiket perawatan baru dicatat");
        await refreshAllViews();
      });
    }

    // Modul 3: Analytics Listeners
    if (verifiedUser.allowedModules.includes("screen-analytics")) {
      ["analyticsPeriodFilter", "analyticsSchemeFilter"].forEach((id) => {
        document.getElementById(id).addEventListener("change", refreshAllViews);
      });

      document.querySelectorAll("#screen-analytics .seg-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          document.querySelectorAll("#screen-analytics .seg-btn").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          currentChartMetric = btn.dataset.metric;
          if (currentAnalyticsData) {
            renderMonthlySvgChart(currentAnalyticsData.series, currentChartMetric);
          }
        });
      });

      document.getElementById("exportAnalyticsCsvBtn").addEventListener("click", exportAnalyticsCSV);
    }

    // Modul 4: Chatbot AI Settings Listeners
    if (verifiedUser.allowedModules.includes("screen-chatbot")) {
      await initChatbotSettingsScreen(verifiedUser);

      document.getElementById("chatbotActiveToggle").addEventListener("change", (e) => {
        document.getElementById("chatbotStatusBadge").textContent = e.target.checked ? "Aktif" : "Nonaktif";
      });

      document.getElementById("chatbotProviderSelect").addEventListener("change", (e) => {
        populateModelDropdown(e.target.value);
      });

      const toggleApiKeyBtn = document.getElementById("toggleApiKeyBtn");
      if (toggleApiKeyBtn) {
        toggleApiKeyBtn.addEventListener("click", () => {
          const inp = document.getElementById("chatbotApiKeyInput");
          const isPwd = inp.type === "password";
          inp.type = isPwd ? "text" : "password";
          toggleApiKeyBtn.textContent = isPwd ? "🙈 Sembunyikan" : "👁️ Lihat";
        });
      }

      document.getElementById("chatbotModelSelect").addEventListener("change", updateModelHintAndSandboxMeta);
      document.getElementById("chatbotLanguageSelect").addEventListener("change", updateModelHintAndSandboxMeta);

      document.getElementById("chatbotTempRange").addEventListener("input", (e) => {
        document.getElementById("chatbotTempValue").textContent = e.target.value;
        updateModelHintAndSandboxMeta();
      });

      document.getElementById("chatbotSystemPromptInput").addEventListener("input", updatePromptCharCount);

      document.querySelectorAll(".prompt-preset-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const presetKey = btn.dataset.preset;
          if (PROMPT_PRESETS[presetKey]) {
            document.getElementById("chatbotSystemPromptInput").value = PROMPT_PRESETS[presetKey];
            updatePromptCharCount();
            showToast(`Preset "${btn.textContent.trim()}" dimuat ke editor`);
          }
        });
      });

      document.getElementById("saveChatbotConfigBtn").addEventListener("click", async () => {
        const canManageModelAndKey = verifiedUser.roleCode === "SUPER_ADMIN";
        const payload = {
          isEnabled: document.getElementById("chatbotActiveToggle").checked,
          temperature: Number(document.getElementById("chatbotTempRange").value),
          maxTokens: Number(document.getElementById("chatbotMaxTokensSelect").value),
          languageMode: document.getElementById("chatbotLanguageSelect").value,
          botName: document.getElementById("chatbotBotNameInput").value.trim(),
          fallbackWhatsapp: document.getElementById("chatbotFallbackWaInput").value.trim(),
          greetingMessage: document.getElementById("chatbotGreetingInput").value.trim(),
          systemPrompt: document.getElementById("chatbotSystemPromptInput").value.trim(),
          includeLiveRates: document.getElementById("ctxIncludeRates").checked,
          includeVaGuide: document.getElementById("ctxIncludeVaGuide").checked,
          includeLiveAvailability: document.getElementById("ctxIncludeLiveAvailability").checked
        };
        if (canManageModelAndKey) {
          payload.provider = document.getElementById("chatbotProviderSelect").value;
          payload.model = document.getElementById("chatbotModelSelect").value;
          payload.apiKey = document.getElementById("chatbotApiKeyInput").value.trim();
        }
        const saveButton = document.getElementById("saveChatbotConfigBtn");
        saveButton.disabled = true;
        try {
          await MockBackend.updateChatbotConfig(payload);
          resetSandboxConversation(payload.greetingMessage);
          showToast("Konfigurasi AI berhasil disimpan");
        } catch (error) {
          showToast(`Gagal menyimpan: ${error.message || "periksa koneksi dan izin Supabase"}`);
        } finally {
          saveButton.disabled = false;
        }
      });

      document.getElementById("resetChatbotConfigBtn").addEventListener("click", async () => {
        const resetButton = document.getElementById("resetChatbotConfigBtn");
        resetButton.disabled = true;
        try {
          await MockBackend.resetChatbotConfig();
          await initChatbotSettingsScreen(verifiedUser);
          showToast("Pengaturan DORA AI dikembalikan ke default");
        } catch (error) {
          showToast(`Gagal mereset: ${error.message || "periksa koneksi dan izin Supabase"}`);
        } finally {
          resetButton.disabled = false;
        }
      });

      // Sandbox Chat Tester
      const sendSandboxMessage = async (text) => {
        const clean = text.trim();
        if (!clean) return;
        const box = document.getElementById("sandboxChatMessages");

        const userBubble = document.createElement("div");
        userBubble.className = "chat-bubble user";
        userBubble.textContent = clean;
        box.appendChild(userBubble);

        const botBubble = document.createElement("div");
        botBubble.className = "chat-bubble bot";
        botBubble.textContent = "Menghubungkan ke Gemini…";
        box.appendChild(botBubble);
        box.scrollTop = box.scrollHeight;
        try {
          botBubble.textContent = await requestSandboxAiReply(clean);
        } catch (error) {
          botBubble.textContent = `Gagal menghubungi AI: ${error.message}`;
        }
        box.scrollTop = box.scrollHeight;
      };

      document.getElementById("sandboxChatForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const input = document.getElementById("sandboxChatInput");
        sendSandboxMessage(input.value);
        input.value = "";
      });

      document.querySelectorAll(".sandbox-quick-btn").forEach((btn) => {
        btn.addEventListener("click", () => sendSandboxMessage(btn.dataset.q));
      });
    }

    // API Inspector Modal
    document.getElementById("openApiInspectorBtn").addEventListener("click", () => {
      updateApiInspectorView();
      document.getElementById("apiInspectorModal").classList.remove("hidden");
    });
    document.getElementById("closeApiInspectorBtn").addEventListener("click", () => {
      document.getElementById("apiInspectorModal").classList.add("hidden");
    });
    document.getElementById("refreshJsonBtn").addEventListener("click", () => {
      updateApiInspectorView();
      showToast("State JSON diperbarui");
    });
    document.getElementById("resetDemoDataBtn").addEventListener("click", async () => {
      await MockBackend.resetDatabase();
      updateApiInspectorView();
      await refreshAllViews();
      if (verifiedUser.allowedModules.includes("screen-chatbot")) {
        await initChatbotSettingsScreen(verifiedUser);
      }
      showToast("Database dikembalikan ke data awal");
    });

    await refreshAllViews();
  });
})();
