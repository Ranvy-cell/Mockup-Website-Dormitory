/**
 * ============================================================================
 * CUSTOMER MOCK BACKEND & AI CONCIERGE ENGINE (customer-mock-api.js)
 * ============================================================================
 */

const CUSTOMER_API_CONFIG = {
  USE_MOCK: true,
  BASE_URL: "http://localhost:8000/api",
  STORAGE_KEY: "sim_dorm_upi_db_v1",
  SIMULATED_DELAY_MS: 220
};

const SEED_DB = {
  totalCapacity: 200,
  cleaningStaffCount: 11,
  technicianCount: 1,
  bookings: [
    {
      id: "DRM-2026-001",
      createdAt: "2026-10-01",
      bookerName: "Azizbek Karimov (PIC Uzbekistan)",
      programCategory: "Mahasiswa Internasional (DKUI)",
      originRegion: "Uzbekistan",
      contactPhone: "+998901234501",
      building: "Gedung A",
      roomNumbers: "A-101 s.d. A-111 (11 Kamar)",
      roomsCount: 11,
      guestsCount: 22,
      scheme: "bulanan",
      duration: 6,
      totalAmount: 99000000,
      vaNumber: "880120260001",
      status: "Terverifikasi",
      proofFile: "transfer_dkui_uzbek_batch1.pdf",
      senderBank: "BNI Internasional",
      transferDate: "2026-10-02"
    },
    {
      id: "DRM-2026-006",
      createdAt: "2026-10-10",
      bookerName: "Yohanes Kogoya (PIC Gasing Papua Batch 1)",
      programCategory: "Program Gasing (Nasional)",
      originRegion: "Papua Pegunungan",
      contactPhone: "081248002201",
      building: "Gedung A",
      roomNumbers: "A-201 s.d. A-220 (20 Kamar)",
      roomsCount: 20,
      guestsCount: 40,
      scheme: "bulanan",
      duration: 3,
      totalAmount: 90000000,
      vaNumber: "880120260006",
      status: "Terverifikasi",
      proofFile: "sp2d_gasing_papua_b1.pdf",
      senderBank: "Transfer Instansi / Bendahara",
      transferDate: "2026-10-12"
    },
    {
      id: "DRM-2026-008",
      createdAt: "2026-10-15",
      bookerName: "Dedi Kurniawan (PIC SMK Go Global Jepang)",
      programCategory: "SMK Go Global",
      originRegion: "Jawa Barat",
      contactPhone: "085721003301",
      building: "Gedung B",
      roomNumbers: "B-101 s.d. B-115 (15 Kamar)",
      roomsCount: 15,
      guestsCount: 30,
      scheme: "bulanan",
      duration: 2,
      totalAmount: 45000000,
      vaNumber: "880120260008",
      status: "Terverifikasi",
      proofFile: "bukti_va_smk_jepang.pdf",
      senderBank: "Mandiri Livin",
      transferDate: "2026-10-16"
    },
    {
      id: "DRM-2026-013",
      createdAt: "2026-11-15",
      bookerName: "Farhod Rustamov (Short Course DKUI)",
      programCategory: "Mahasiswa Internasional (DKUI)",
      originRegion: "Uzbekistan",
      contactPhone: "081399001113",
      building: "Gedung A",
      roomNumbers: "Menunggu Alokasi",
      roomsCount: 2,
      guestsCount: 4,
      scheme: "bulanan",
      duration: 1,
      totalAmount: 3000000,
      vaNumber: "880120260013",
      status: "Menunggu Verifikasi",
      proofFile: "transfer_farhod_sintag.jpg",
      senderBank: "BNI Mobile",
      transferDate: "2026-11-16"
    },
    {
      id: "DRM-2026-016",
      createdAt: "2026-11-23",
      bookerName: "Rombongan Pelatihan Guru Daerah 3T",
      programCategory: "Program Gasing (Nasional)",
      originRegion: "Maluku Utara",
      contactPhone: "081299887716",
      building: "Gedung A",
      roomNumbers: "Belum Dialokasikan",
      roomsCount: 8,
      guestsCount: 16,
      scheme: "harian",
      duration: 4,
      totalAmount: 9600000,
      vaNumber: "880120260016",
      status: "Menunggu Pembayaran",
      proofFile: null,
      senderBank: null,
      transferDate: null
    },
    {
      id: "DRM-2026-017",
      createdAt: "2026-11-25",
      bookerName: "Nadia Putri (Tamu Wisuda UPI)",
      programCategory: "Tamu Kerjasama / Umum",
      originRegion: "Bekasi",
      contactPhone: "087811223317",
      building: "Gedung B",
      roomNumbers: "Belum Dialokasikan",
      roomsCount: 2,
      guestsCount: 4,
      scheme: "harian",
      duration: 2,
      totalAmount: 1200000,
      vaNumber: "880120260017",
      status: "Menunggu Pembayaran",
      proofFile: null,
      senderBank: null,
      transferDate: null
    },
    {
      id: "DRM-2026-018",
      createdAt: "2026-11-26",
      bookerName: "Delegasi Pertukaran Mahasiswa ASEAN",
      programCategory: "Mahasiswa Internasional (DKUI)",
      originRegion: "Malaysia",
      contactPhone: "081355667718",
      building: "Gedung A",
      roomNumbers: "Belum Dialokasikan",
      roomsCount: 3,
      guestsCount: 6,
      scheme: "harian",
      duration: 5,
      totalAmount: 4500000,
      vaNumber: "880120260018",
      status: "Menunggu Pembayaran",
      proofFile: null,
      senderBank: null,
      transferDate: null
    }
  ],
  maintenanceTickets: []
};

class CustomerMockBackend {
  constructor() {
    if (!localStorage.getItem(CUSTOMER_API_CONFIG.STORAGE_KEY)) {
      localStorage.setItem(CUSTOMER_API_CONFIG.STORAGE_KEY, JSON.stringify(SEED_DB));
    }
  }

  _readDb() {
    return JSON.parse(localStorage.getItem(CUSTOMER_API_CONFIG.STORAGE_KEY));
  }

  _writeDb(db) {
    localStorage.setItem(CUSTOMER_API_CONFIG.STORAGE_KEY, JSON.stringify(db));
  }

  _delay(ms = CUSTOMER_API_CONFIG.SIMULATED_DELAY_MS) {
    return new Promise((r) => setTimeout(r, ms));
  }

  async getAvailability() {
    const sb = typeof window.getSupabaseClient === "function" ? window.getSupabaseClient() : null;
    if (sb) {
      const [{ data: settings }, { data: bookings, error }] = await Promise.all([
        sb.from("dorm_settings").select("total_capacity").eq("id", 1).maybeSingle(),
        sb.from("bookings").select("building, rooms_count").eq("status", "Terverifikasi")
      ]);
      if (!error && bookings) {
        const totalCapacity = Number(settings?.total_capacity || 200);
        const occA = bookings
          .filter((b) => b.building === "Gedung A")
          .reduce((s, b) => s + Number(b.rooms_count || 0), 0);
        const occB = bookings
          .filter((b) => b.building === "Gedung B")
          .reduce((s, b) => s + Number(b.rooms_count || 0), 0);
        const totalOccupied = occA + occB;
        return {
          status: 200,
          data: {
            totalCapacity,
            occupiedRooms: totalOccupied,
            availableRooms: Math.max(0, totalCapacity - totalOccupied),
            gedungA: { capacity: 100, occupied: occA, available: Math.max(0, 100 - occA) },
            gedungB: { capacity: 100, occupied: occB, available: Math.max(0, 100 - occB) }
          }
        };
      }
    }
    if (!CUSTOMER_API_CONFIG.USE_MOCK) {
      const res = await fetch(`${CUSTOMER_API_CONFIG.BASE_URL}/kpis`);
      return res.json();
    }
    await this._delay(120);
    const db = this._readDb();
    const verified = db.bookings.filter((b) => b.status === "Terverifikasi");
    const occA = verified
      .filter((b) => b.building === "Gedung A")
      .reduce((s, b) => s + Number(b.roomsCount || 0), 0);
    const occB = verified
      .filter((b) => b.building === "Gedung B")
      .reduce((s, b) => s + Number(b.roomsCount || 0), 0);

    const totalOccupied = occA + occB;
    return {
      status: 200,
      data: {
        totalCapacity: db.totalCapacity,
        occupiedRooms: totalOccupied,
        availableRooms: Math.max(0, db.totalCapacity - totalOccupied),
        gedungA: { capacity: 100, occupied: occA, available: Math.max(0, 100 - occA) },
        gedungB: { capacity: 100, occupied: occB, available: Math.max(0, 100 - occB) }
      }
    };
  }

  async getBookingByCode(code) {
    const clean = code.trim().toUpperCase();
    const sb = typeof window.getSupabaseClient === "function" ? window.getSupabaseClient() : null;
    if (sb) {
      const { data, error } = await sb
        .from("bookings")
        .select("*")
        .ilike("id", clean)
        .maybeSingle();
      if (error || !data) {
        return { status: 404, message: `Kode booking "${clean}" tidak ditemukan.` };
      }
      return { status: 200, data: window.mapBookingFromDb(data) };
    }
    if (!CUSTOMER_API_CONFIG.USE_MOCK) {
      const res = await fetch(`${CUSTOMER_API_CONFIG.BASE_URL}/bookings/${encodeURIComponent(code)}`);
      return res.json();
    }
    await this._delay();
    const db = this._readDb();
    const found = db.bookings.find((b) => b.id.toUpperCase() === clean);
    if (!found) {
      return { status: 404, message: `Kode booking "${clean}" tidak ditemukan.` };
    }
    return { status: 200, data: found };
  }

  async createBooking(payload) {
    const sb = typeof window.getSupabaseClient === "function" ? window.getSupabaseClient() : null;
    if (sb) {
      const { data: existingIds } = await sb.from("bookings").select("id");
      const maxSeq = (existingIds || []).reduce((max, row) => {
        const m = String(row.id || "").match(/DRM-\d{4}-(\d+)/i);
        return m ? Math.max(max, Number(m[1])) : max;
      }, 0);
      const nextNum = String(maxSeq + 1).padStart(3, "0");
      const newCode = `DRM-2026-${nextNum}`;
      const newVa = `880120260${nextNum}`;
      const rate = payload.scheme === "bulanan" ? 1500000 : 300000;
      const totalAmount = Number(payload.roomsCount) * Number(payload.duration) * rate;

      const dbRow = {
        id: newCode,
        created_at: payload.checkInDate || new Date().toISOString().slice(0, 10),
        booker_name: payload.bookerName,
        program_category: payload.programCategory,
        origin_region: payload.originRegion,
        contact_phone: payload.contactPhone,
        building: payload.building,
        room_numbers: "Belum Dialokasikan",
        rooms_count: Number(payload.roomsCount),
        guests_count: Number(payload.roomsCount) * 2,
        scheme: payload.scheme,
        duration: Number(payload.duration),
        total_amount: totalAmount,
        va_number: newVa,
        status: "Menunggu Pembayaran",
        notes: payload.notes || ""
      };

      const { data, error } = await sb.from("bookings").insert(dbRow).select().single();
      if (error) {
        return { status: 500, message: `Gagal menyimpan reservasi ke Supabase: ${error.message}` };
      }
      return { status: 201, data: window.mapBookingFromDb(data) };
    }
    if (!CUSTOMER_API_CONFIG.USE_MOCK) {
      const res = await fetch(`${CUSTOMER_API_CONFIG.BASE_URL}/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      return res.json();
    }
    await this._delay();
    const db = this._readDb();
    const nextNum = String(db.bookings.length + 1).padStart(3, "0");
    const newCode = `DRM-2026-${nextNum}`;
    const newVa = `880120260${nextNum}`;
    const rate = payload.scheme === "bulanan" ? 1500000 : 300000;
    const totalAmount = Number(payload.roomsCount) * Number(payload.duration) * rate;

    const record = {
      id: newCode,
      createdAt: payload.checkInDate || new Date().toISOString().slice(0, 10),
      bookerName: payload.bookerName,
      programCategory: payload.programCategory,
      originRegion: payload.originRegion,
      contactPhone: payload.contactPhone,
      building: payload.building,
      roomNumbers: "Belum Dialokasikan",
      roomsCount: Number(payload.roomsCount),
      guestsCount: Number(payload.roomsCount) * 2,
      scheme: payload.scheme,
      duration: Number(payload.duration),
      totalAmount,
      vaNumber: newVa,
      status: "Menunggu Pembayaran",
      proofFile: null,
      senderBank: null,
      transferDate: null,
      notes: payload.notes || ""
    };

    db.bookings.unshift(record);
    this._writeDb(db);
    return { status: 201, data: record };
  }

  async submitPaymentProof(code, proofPayload) {
    const sb = typeof window.getSupabaseClient === "function" ? window.getSupabaseClient() : null;
    if (sb) {
      const clean = code.trim().toUpperCase();
      let proofUrl = null;
      if (proofPayload.proofFile instanceof File) {
        const ext = proofPayload.proofFile.name.split(".").pop() || "bin";
        const filePath = `${clean}/${Date.now()}.${ext}`;
        const bucket = window.SUPABASE_CONFIG?.STORAGE_BUCKET || "payment-proofs";
        const { error: uploadErr } = await sb.storage
          .from(bucket)
          .upload(filePath, proofPayload.proofFile, { upsert: true });
        if (!uploadErr) {
          const { data: pubData } = sb.storage.from(bucket).getPublicUrl(filePath);
          proofUrl = pubData?.publicUrl || null;
        }
      }

      const { data, error } = await sb
        .from("bookings")
        .update({
          status: "Menunggu Verifikasi",
          room_numbers: "Menunggu Alokasi",
          sender_bank: proofPayload.senderBank,
          transfer_date: proofPayload.transferDate || null,
          paid_amount: Number(proofPayload.paidAmount),
          proof_file: proofPayload.proofFileName,
          proof_url: proofUrl,
          updated_at: new Date().toISOString()
        })
        .ilike("id", clean)
        .select()
        .maybeSingle();

      if (error || !data) {
        return { status: 404, message: error?.message || "Kode booking tidak ditemukan." };
      }
      return { status: 200, data: window.mapBookingFromDb(data) };
    }
    if (!CUSTOMER_API_CONFIG.USE_MOCK) {
      const res = await fetch(`${CUSTOMER_API_CONFIG.BASE_URL}/bookings/${encodeURIComponent(code)}/proof`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(proofPayload)
      });
      return res.json();
    }
    await this._delay();
    const db = this._readDb();
    const idx = db.bookings.findIndex((b) => b.id.toUpperCase() === code.trim().toUpperCase());
    if (idx === -1) {
      return { status: 404, message: "Kode booking tidak ditemukan." };
    }

    db.bookings[idx] = {
      ...db.bookings[idx],
      status: "Menunggu Verifikasi",
      roomNumbers: "Menunggu Alokasi",
      senderBank: proofPayload.senderBank,
      transferDate: proofPayload.transferDate,
      paidAmount: Number(proofPayload.paidAmount),
      proofFile: proofPayload.proofFileName
    };
    this._writeDb(db);
    return { status: 200, data: db.bookings[idx] };
  }

  async getChatbotConfig() {
    const sb = typeof window.getSupabaseClient === "function" ? window.getSupabaseClient() : null;
    if (sb) {
      const { data } = await sb.from("dorm_settings").select("chatbot_config").eq("id", 1).maybeSingle();
      if (data?.chatbot_config) return data.chatbot_config;
    }
    const db = this._readDb();
    return db.chatbotConfig || null;
  }

  async askAiConcierge(userMessage) {
    const text = userMessage.trim();
    const cfg = await this.getChatbotConfig();

    if (cfg?.isEnabled === false) {
      return { reply: "DORA AI sedang dinonaktifkan. Silakan hubungi Admin Dormitory melalui WhatsApp untuk bantuan.", actionLabel: "Hubungi Admin", actionUrl: `https://wa.me/${cfg.fallbackWhatsapp || "6281220001954"}` };
    }

    if ((cfg?.provider || "google") !== "google") {
      return { reply: `Provider ${cfg.provider} belum memiliki koneksi API pada portal ini. Pilih Google Gemini atau gunakan jawaban bantuan dasar sementara.`, actionLabel: "Pesan Kamar", actionUrl: "booking.html" };
    }

    if (!cfg?.apiKey) {
      return { reply: "DORA AI belum tersambung: API Key Gemini belum diatur. Minta administrator mengisi API Key di Pengaturan Chatbot.", actionLabel: "Pesan Kamar", actionUrl: "booking.html" };
    }

    // Jika API Key Gemini sudah diatur oleh Direktur di Admin Portal, panggil Gemini API langsung
    if (cfg && cfg.isEnabled !== false && cfg.apiKey && (cfg.provider || "google") === "google") {
      try {
        const avail = (await this.getAvailability()).data;
        const modelName = cfg.model || "gemini-2.5-flash";
        const systemInstruction = [
          cfg.systemPrompt || "Anda adalah DORA AI, asisten virtual resmi Dormitory UPI Bandung.",
          `Data Live Ketersediaan Kamar Saat Ini: Total Tersedia ${avail.availableRooms}/${avail.totalCapacity} kamar (Gedung A tersedia ${avail.gedungA.available} kamar, Gedung B tersedia ${avail.gedungB.available} kamar).`,
          "Tarif Resmi: Skema Harian Rp 300.000/kamar/malam, Skema Bulanan Rp 1.500.000/kamar/bulan (maks 2 orang/kamar)."
        ].join("\n\n");

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelName)}:generateContent?key=${encodeURIComponent(cfg.apiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: systemInstruction }] },
              contents: [{ role: "user", parts: [{ text }] }],
              generationConfig: {
                temperature: Number(cfg.temperature ?? 0.2),
                maxOutputTokens: Number(cfg.maxTokens ?? 1024)
              }
            })
          }
        );

        const json = await res.json();
        if (res.ok) {
          const replyText = json?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (replyText) {
            return {
              reply: replyText,
              actionLabel: "Pesan Kamar Sekarang",
              actionUrl: "booking.html"
            };
          }
        }
        const apiMessage = json?.error?.message || `HTTP ${res.status}`;
        return { reply: `Gemini tidak dapat menjawab (${apiMessage}). Periksa API Key, akses model, dan koneksi internet.`, actionLabel: "Hubungi Admin", actionUrl: `https://wa.me/${cfg.fallbackWhatsapp || "6281220001954"}` };
      } catch (err) {
        console.warn("Koneksi Gemini gagal:", err);
        return { reply: "Tidak dapat terhubung ke Gemini. Periksa koneksi internet atau hubungi Admin Dormitory.", actionLabel: "Hubungi Admin", actionUrl: `https://wa.me/${cfg.fallbackWhatsapp || "6281220001954"}` };
      }
    }

    await this._delay(550);
    const lower = text.toLowerCase();
    const isEnglish = /(room|price|how|book|available|dorm|hello|hi|international|pay|status)/i.test(lower);

    const codeMatch = text.match(/DRM-\d{4}-\d{3}/i);
    if (codeMatch) {
      const lookup = await this.getBookingByCode(codeMatch[0]);
      if (lookup.status === 200) {
        const b = lookup.data;
        return {
          reply:
            `Status Reservasi **${b.id}**:\n` +
            `• Pemesan: ${b.bookerName}\n` +
            `• Status: **${b.status}**
` +
            `• Alokasi Kamar: ${b.building} (${b.roomNumbers})
` +
            `• Tagihan VA: Rp ${Number(b.totalAmount).toLocaleString("id-ID")}`,
          actionLabel: b.status === "Menunggu Pembayaran" ? "Bayar & Upload Bukti" : "Buka Halaman Tagihan",
          actionUrl: `payment.html?code=${encodeURIComponent(b.id)}`
        };
      }
      return {
        reply: `Kode booking **${codeMatch[0].toUpperCase()}** belum ditemukan. Silakan periksa kembali kode Anda atau ajukan reservasi baru.`,
        actionLabel: "Buat Reservasi Baru",
        actionUrl: "booking.html"
      };
    }

    if (/(kosong|tersedia|kamar|available|availability|capacity|sisa)/i.test(lower)) {
      const avail = (await this.getAvailability()).data;
      if (isEnglish) {
        return {
          reply:
            `Live Room Availability at Dormitory UPI:\n` +
            `• **Total Available:** ${avail.availableRooms} / ${avail.totalCapacity} rooms
` +
            `• **Building A:** ${avail.gedungA.available} rooms
` +
            `• **Building B:** ${avail.gedungB.available} rooms`,
          actionLabel: "Reserve a Room",
          actionUrl: "booking.html"
        };
      }
      return {
        reply:
          `Ketersediaan Kamar Dormitory UPI Saat Ini:\n` +
          `• **Total Tersedia:** ${avail.availableRooms} dari ${avail.totalCapacity} kamar\n` +
          `• **Gedung A:** ${avail.gedungA.available} kamar kosong\n` +
          `• **Gedung B:** ${avail.gedungB.available} kamar kosong`,
        actionLabel: "Pesan Kamar Sekarang",
        actionUrl: "booking.html"
      };
    }

    if (/(tarif|harga|biaya|bayar berapa|price|rate|cost|fee)/i.test(lower)) {
      return {
        reply:
          `Tarif Resmi Dormitory UPI:\n` +
          `• **Skema Harian:** Rp 300.000 / kamar / malam
` +
          `• **Skema Bulanan:** Rp 1.500.000 / kamar / bulan (DKUI, Program Gasing, SMK Go Global)\n\n` +
          `Kapasitas maksimal 2 orang per kamar.`,
        actionLabel: "Lanjut ke Pemesanan",
        actionUrl: "booking.html"
      };
    }

    if (/(rombongan|pic|gasing|smk|dkui|va|virtual account|sintag|bukti|transfer)/i.test(lower)) {
      return {
        reply:
          `Alur Pemesanan Rombongan (PIC) & Pembayaran VA:\n` +
          `1. Satu koordinator (PIC) mengisi formulir reservasi sesuai total kamar.\n` +
          `2. Sistem otomatis menerbitkan Kode Booking & Nomor VA SINTAG.\n` +
          `3. Unggah bukti transfer pada halaman pembayaran agar kamar segera dialokasikan.`,
        actionLabel: "Buka Halaman Pembayaran",
        actionUrl: "payment.html"
      };
    }

    return {
      reply:
        `Halo! Saya **DORA**, asisten virtual Dormitory UPI.\n\n` +
        `Silakan tanyakan ketersediaan kamar, tarif, pemesanan rombongan, atau ketik kode booking **DRM-2026-XXX** Anda.`,
      actionLabel: "Mulai Reservasi",
      actionUrl: "booking.html"
    };
  }
}

window.CustomerAPI = new CustomerMockBackend();
