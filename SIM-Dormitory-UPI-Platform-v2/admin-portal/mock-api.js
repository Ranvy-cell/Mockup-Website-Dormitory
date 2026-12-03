/**
 * ============================================================================
 * MOCK BACK-END LAYER — SIM-DORM UPI (admin-portal/mock-api.js)
 * ============================================================================
 */

const API_CONFIG = {
  USE_MOCK: true,
  BASE_URL: "http://localhost:8000/api",
  STORAGE_KEY: "sim_dorm_upi_db_v1",
  SIMULATED_DELAY_MS: 200
};

const DEFAULT_CHATBOT_CONFIG = {
  isEnabled: true,
  botName: "DORA AI (Dormitory Assistant)",
  provider: "google",
  model: "gemini-2.5-flash",
  apiKey: "",
  temperature: 0.2,
  maxTokens: 1024,
  languageMode: "bilingual_id_en",
  fallbackWhatsapp: "6281220001954",
  greetingMessage:
    "Halo! Saya DORA AI, asisten virtual resmi Dormitory UPI. Ada yang bisa saya bantu terkait tarif kamar, fasilitas, atau pembayaran VA SINTAG?",
  includeLiveRates: true,
  includeVaGuide: true,
  includeLiveAvailability: true,
  systemPrompt: `Anda adalah DORA AI (Dormitory Operational & Reservation Assistant), asisten virtual resmi Pengelola Asrama (Dormitory) Universitas Pendidikan Indonesia (UPI) Bandung.

TUGAS UTAMA:
1. Menjawab pertanyaan calon tamu, mahasiswa DKUI, peserta Program Gasing, dan SMK Go Global secara ramah, ringkas, dan akurat.
2. Memberikan informasi tarif resmi:
   - Skema Harian: Rp 300.000 / kamar / malam (kapasitas maks. 2 orang).
   - Skema Bulanan: Rp 1.500.000 / kamar / bulan (kapasitas maks. 2 orang).
3. Menjelaskan alur pembayaran resmi satu pintu melalui Virtual Account (VA) SINTAG UPI dan pengunggahan bukti bayar pada Portal Tamu.
4. Menyampaikan informasi fasilitas Gedung A & Gedung B (Wi-Fi kampus, kamar mandi dalam, area belajar bersama, layanan air galon mitra Al'masum, serta laundry lantai 5).

BATASAN & ESKALASI:
- Jangan menjanjikan nomor kamar spesifik sebelum pembayaran diverifikasi oleh Admin (Bu Suci).
- Jika pengguna mengajukan komplain teknis mendesak, negosiasi khusus instansi, atau pertanyaan di luar SOP, arahkan untuk menghubungi WhatsApp Front Office Dormitory UPI.
- Gunakan Bahasa Indonesia yang sopan atau Bahasa Inggris jika tamu menyapa dalam Bahasa Inggris.`
};

const HISTORICAL_MONTHLY_2026 = [
  { monthKey: "2026-01", label: "Jan", verifiedRevenue: 68500000, pendingRevenue: 0, rooms: 46, bookingsCount: 8 },
  { monthKey: "2026-02", label: "Feb", verifiedRevenue: 74000000, pendingRevenue: 0, rooms: 50, bookingsCount: 9 },
  { monthKey: "2026-03", label: "Mar", verifiedRevenue: 82500000, pendingRevenue: 0, rooms: 55, bookingsCount: 11 },
  { monthKey: "2026-04", label: "Apr", verifiedRevenue: 91000000, pendingRevenue: 0, rooms: 61, bookingsCount: 12 },
  { monthKey: "2026-05", label: "Mei", verifiedRevenue: 88000000, pendingRevenue: 0, rooms: 59, bookingsCount: 10 },
  { monthKey: "2026-06", label: "Jun", verifiedRevenue: 105000000, pendingRevenue: 0, rooms: 70, bookingsCount: 14 },
  { monthKey: "2026-07", label: "Jul", verifiedRevenue: 118500000, pendingRevenue: 0, rooms: 79, bookingsCount: 15 },
  { monthKey: "2026-08", label: "Agu", verifiedRevenue: 132000000, pendingRevenue: 0, rooms: 88, bookingsCount: 16 },
  { monthKey: "2026-09", label: "Sep", verifiedRevenue: 146000000, pendingRevenue: 0, rooms: 97, bookingsCount: 17 }
];

const INITIAL_DATABASE = {
  totalCapacity: 200,
  cleaningStaffCount: 11,
  technicianCount: 1,
  chatbotConfig: { ...DEFAULT_CHATBOT_CONFIG },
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
      id: "DRM-2026-002",
      createdAt: "2026-10-03",
      bookerName: "Chen Wei (PIC Delegasi China)",
      programCategory: "Mahasiswa Internasional (DKUI)",
      originRegion: "China",
      contactPhone: "081298001102",
      building: "Gedung A",
      roomNumbers: "A-112 s.d. A-116 (5 Kamar)",
      roomsCount: 5,
      guestsCount: 10,
      scheme: "bulanan",
      duration: 6,
      totalAmount: 45000000,
      vaNumber: "880120260002",
      status: "Terverifikasi",
      proofFile: "bukti_va_china_dkui.jpg",
      senderBank: "Mandiri Livin",
      transferDate: "2026-10-04"
    },
    {
      id: "DRM-2026-003",
      createdAt: "2026-10-05",
      bookerName: "Haruto Takahashi",
      programCategory: "Mahasiswa Internasional (DKUI)",
      originRegion: "Jepang",
      contactPhone: "081322001103",
      building: "Gedung A",
      roomNumbers: "A-117",
      roomsCount: 1,
      guestsCount: 2,
      scheme: "bulanan",
      duration: 4,
      totalAmount: 6000000,
      vaNumber: "880120260003",
      status: "Terverifikasi",
      proofFile: "struk_va_takahashi.png",
      senderBank: "BNI Mobile",
      transferDate: "2026-10-05"
    },
    {
      id: "DRM-2026-004",
      createdAt: "2026-10-06",
      bookerName: "Amina Juma",
      programCategory: "Mahasiswa Internasional (DKUI)",
      originRegion: "Tanzania",
      contactPhone: "081322001104",
      building: "Gedung A",
      roomNumbers: "A-118",
      roomsCount: 1,
      guestsCount: 2,
      scheme: "bulanan",
      duration: 6,
      totalAmount: 9000000,
      vaNumber: "880120260004",
      status: "Terverifikasi",
      proofFile: "va_tanzania_dkui.pdf",
      senderBank: "BNI Teller",
      transferDate: "2026-10-07"
    },
    {
      id: "DRM-2026-005",
      createdAt: "2026-10-07",
      bookerName: "Nurlan Suleimenov",
      programCategory: "Mahasiswa Internasional (DKUI)",
      originRegion: "Kazakhstan",
      contactPhone: "081322001105",
      building: "Gedung A",
      roomNumbers: "A-119",
      roomsCount: 1,
      guestsCount: 2,
      scheme: "bulanan",
      duration: 6,
      totalAmount: 9000000,
      vaNumber: "880120260005",
      status: "Terverifikasi",
      proofFile: "bukti_kazakhstan.jpg",
      senderBank: "BNI Mobile",
      transferDate: "2026-10-08"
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
      id: "DRM-2026-007",
      createdAt: "2026-10-12",
      bookerName: "Maria Wenda (PIC Gasing Daerah Terluar Batch 2)",
      programCategory: "Program Gasing (Nasional)",
      originRegion: "Papua Selatan & NTT",
      contactPhone: "081248002202",
      building: "Gedung A",
      roomNumbers: "A-301 s.d. A-320 (20 Kamar)",
      roomsCount: 20,
      guestsCount: 40,
      scheme: "bulanan",
      duration: 3,
      totalAmount: 90000000,
      vaNumber: "880120260007",
      status: "Terverifikasi",
      proofFile: "sp2d_gasing_papua_b2.pdf",
      senderBank: "Transfer Instansi / Bendahara",
      transferDate: "2026-10-14"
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
      id: "DRM-2026-009",
      createdAt: "2026-10-18",
      bookerName: "Siti Rahmawati (PIC SMK Go Global Korea)",
      programCategory: "SMK Go Global",
      originRegion: "Jawa Tengah & Jabar",
      contactPhone: "085721003302",
      building: "Gedung B",
      roomNumbers: "B-201 s.d. B-215 (15 Kamar)",
      roomsCount: 15,
      guestsCount: 30,
      scheme: "bulanan",
      duration: 2,
      totalAmount: 45000000,
      vaNumber: "880120260009",
      status: "Terverifikasi",
      proofFile: "bukti_va_smk_korea.jpg",
      senderBank: "BNI Mobile",
      transferDate: "2026-10-19"
    },
    {
      id: "DRM-2026-010",
      createdAt: "2026-11-02",
      bookerName: "Dr. Hendra Wijaya (Visiting Lecturer)",
      programCategory: "Tamu Kerjasama / Umum",
      originRegion: "Yogyakarta",
      contactPhone: "081122334410",
      building: "Gedung B",
      roomNumbers: "B-301",
      roomsCount: 1,
      guestsCount: 1,
      scheme: "harian",
      duration: 4,
      totalAmount: 1200000,
      vaNumber: "880120260010",
      status: "Terverifikasi",
      proofFile: "struk_hendra_ugm.png",
      senderBank: "BCA Transfer",
      transferDate: "2026-11-02"
    },
    {
      id: "DRM-2026-011",
      createdAt: "2026-11-05",
      bookerName: "Tim Akreditasi LAMEMBA",
      programCategory: "Tamu Kerjasama / Umum",
      originRegion: "Jakarta",
      contactPhone: "081122334411",
      building: "Gedung B",
      roomNumbers: "B-302 s.d. B-304 (3 Kamar)",
      roomsCount: 3,
      guestsCount: 3,
      scheme: "harian",
      duration: 3,
      totalAmount: 2700000,
      vaNumber: "880120260011",
      status: "Terverifikasi",
      proofFile: "bukti_va_asesor.pdf",
      senderBank: "BNI Mobile",
      transferDate: "2026-11-06"
    },
    {
      id: "DRM-2026-012",
      createdAt: "2026-11-10",
      bookerName: "Kontingen POMNAS Atletik",
      programCategory: "Tamu Kerjasama / Umum",
      originRegion: "Kalimantan Timur",
      contactPhone: "081122334412",
      building: "Gedung B",
      roomNumbers: "B-305 s.d. B-310 (6 Kamar)",
      roomsCount: 6,
      guestsCount: 12,
      scheme: "harian",
      duration: 5,
      totalAmount: 9000000,
      vaNumber: "880120260012",
      status: "Terverifikasi",
      proofFile: "va_kontingen_kaltim.jpg",
      senderBank: "Mandiri Transfer",
      transferDate: "2026-11-11"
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
      id: "DRM-2026-014",
      createdAt: "2026-11-18",
      bookerName: "Panitia Seminar Nasional FPEB",
      programCategory: "Tamu Kerjasama / Umum",
      originRegion: "Surabaya",
      contactPhone: "081234009914",
      building: "Gedung B",
      roomNumbers: "Menunggu Alokasi",
      roomsCount: 4,
      guestsCount: 8,
      scheme: "harian",
      duration: 2,
      totalAmount: 2400000,
      vaNumber: "880120260014",
      status: "Menunggu Verifikasi",
      proofFile: "bukti_transfer_semnas_fpeb.pdf",
      senderBank: "Mandiri Livin",
      transferDate: "2026-11-19"
    },
    {
      id: "DRM-2026-015",
      createdAt: "2026-11-20",
      bookerName: "Lembaga Bahasa Korea Sejong",
      programCategory: "SMK Go Global",
      originRegion: "Bandung",
      contactPhone: "085611223315",
      building: "Gedung B",
      roomNumbers: "Menunggu Alokasi",
      roomsCount: 5,
      guestsCount: 10,
      scheme: "bulanan",
      duration: 1,
      totalAmount: 7500000,
      vaNumber: "880120260015",
      status: "Menunggu Verifikasi",
      proofFile: "struk_va_sejong_upi.png",
      senderBank: "BNI Teller",
      transferDate: "2026-11-21"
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
      createdAt: "2026-12-01",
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
      createdAt: "2026-12-02",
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
  maintenanceTickets: [
    {
      id: "TKT-01",
      location: "Gedung A Lantai 2 (Kamar A-208)",
      issue: "Keran air kamar mandi bocor ringan",
      priority: "Sedang",
      status: "Dalam Proses"
    },
    {
      id: "TKT-02",
      location: "Gedung B Lantai 5 (Area Laundry)",
      issue: "Saluran pembuangan mesin cuci mampet",
      priority: "Tinggi",
      status: "Terbuka"
    }
  ]
};

class MockBackendService {
  constructor() {
    this.logs = [];
    this._ensureInitialized();
  }

  _ensureInitialized() {
    if (!localStorage.getItem(API_CONFIG.STORAGE_KEY)) {
      localStorage.setItem(API_CONFIG.STORAGE_KEY, JSON.stringify(INITIAL_DATABASE));
    }
  }

  _readDb() {
    this._ensureInitialized();
    const db = JSON.parse(localStorage.getItem(API_CONFIG.STORAGE_KEY));
    if (!db.chatbotConfig) {
      db.chatbotConfig = { ...DEFAULT_CHATBOT_CONFIG };
      this._writeDb(db);
    }
    return db;
  }

  _writeDb(data) {
    localStorage.setItem(API_CONFIG.STORAGE_KEY, JSON.stringify(data));
  }

  _logRequest(method, endpoint, status, summary) {
    const time = new Date().toLocaleTimeString("id-ID");
    this.logs.unshift(`[${time}] ${method} ${endpoint} -> ${status} (${summary})`);
    if (this.logs.length > 40) this.logs.pop();
  }

  _delay() {
    return new Promise((resolve) => setTimeout(resolve, API_CONFIG.SIMULATED_DELAY_MS));
  }

  _getSb() {
    return typeof window.getSupabaseClient === "function" ? window.getSupabaseClient() : null;
  }

  async _fetchSupabaseDb() {
    const sb = this._getSb();
    if (!sb) return null;
    const [{ data: settings }, { data: bookings }, { data: tickets }] = await Promise.all([
      sb.from("dorm_settings").select("*").eq("id", 1).maybeSingle(),
      sb.from("bookings").select("*").order("created_at", { ascending: false }),
      sb.from("maintenance_tickets").select("*").order("created_at", { ascending: false })
    ]);
    return {
      totalCapacity: Number(settings?.total_capacity || INITIAL_DATABASE.totalCapacity),
      cleaningStaffCount: Number(settings?.cleaning_staff_count || INITIAL_DATABASE.cleaningStaffCount),
      technicianCount: Number(settings?.technician_count || INITIAL_DATABASE.technicianCount),
      chatbotConfig: { ...DEFAULT_CHATBOT_CONFIG, ...(settings?.chatbot_config || {}) },
      bookings: (bookings || []).map(window.mapBookingFromDb),
      maintenanceTickets: tickets || []
    };
  }

  async getBookings() {
    const sb = this._getSb();
    if (sb) {
      const { data, error } = await sb.from("bookings").select("*").order("created_at", { ascending: false });
      if (!error && data) {
        const mapped = data.map(window.mapBookingFromDb);
        this._logRequest("GET", "supabase/bookings", 200, `${mapped.length} records`);
        return { status: 200, data: mapped };
      }
    }
    await this._delay();
    const db = this._readDb();
    this._logRequest("GET", "/api/bookings", 200, `${db.bookings.length} records`);
    return { status: 200, data: db.bookings };
  }

  async getBookingByCode(code) {
    const cleanCode = code.trim().toUpperCase();
    const sb = this._getSb();
    if (sb) {
      const { data, error } = await sb.from("bookings").select("*").ilike("id", cleanCode).maybeSingle();
      if (error || !data) {
        this._logRequest("GET", `supabase/bookings/${cleanCode}`, 404, "Not Found");
        return { status: 404, message: `Kode booking "${cleanCode}" tidak ditemukan.` };
      }
      const mapped = window.mapBookingFromDb(data);
      this._logRequest("GET", `supabase/bookings/${cleanCode}`, 200, mapped.status);
      return { status: 200, data: mapped };
    }
    await this._delay();
    const db = this._readDb();
    const found = db.bookings.find((b) => b.id.toUpperCase() === cleanCode);
    if (!found) {
      this._logRequest("GET", `/api/bookings/${cleanCode}`, 404, "Not Found");
      return { status: 404, message: `Kode booking "${cleanCode}" tidak ditemukan.` };
    }
    this._logRequest("GET", `/api/bookings/${cleanCode}`, 200, found.status);
    return { status: 200, data: found };
  }

  async createBooking(payload) {
    const sb = this._getSb();
    if (sb) {
      const { data: existingIds } = await sb.from("bookings").select("id");
      const maxSeq = (existingIds || []).reduce((max, row) => {
        const m = String(row.id || "").match(/DRM-\d{4}-(\d+)/i);
        return m ? Math.max(max, Number(m[1])) : max;
      }, 0);
      const nextNum = String(maxSeq + 1).padStart(3, "0");
      const newCode = `DRM-2026-${nextNum}`;
      const newVa = `880120260${nextNum}`;
      const unitRate = payload.scheme === "bulanan" ? 1500000 : 300000;
      const totalAmount = payload.roomsCount * payload.duration * unitRate;

      const { data, error } = await sb
        .from("bookings")
        .insert({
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
        })
        .select()
        .single();
      if (error) {
        this._logRequest("POST", "supabase/bookings", 500, error.message);
        return { status: 500, message: error.message };
      }
      this._logRequest("POST", "supabase/bookings", 201, `Created ${newCode}`);
      return { status: 201, message: "Reservasi berhasil dibuat", data: window.mapBookingFromDb(data) };
    }
    await this._delay();
    const db = this._readDb();
    const nextNum = String(db.bookings.length + 1).padStart(3, "0");
    const newCode = `DRM-2026-${nextNum}`;
    const newVa = `880120260${nextNum}`;
    const unitRate = payload.scheme === "bulanan" ? 1500000 : 300000;
    const totalAmount = payload.roomsCount * payload.duration * unitRate;

    const newRecord = {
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

    db.bookings.unshift(newRecord);
    this._writeDb(db);
    this._logRequest("POST", "/api/bookings", 201, `Created ${newCode}`);
    return { status: 201, message: "Reservasi berhasil dibuat", data: newRecord };
  }

  async submitPaymentProof(code, proofPayload) {
    await this._delay();
    const db = this._readDb();
    const idx = db.bookings.findIndex((b) => b.id.toUpperCase() === code.trim().toUpperCase());
    if (idx === -1) {
      this._logRequest("PATCH", `/api/bookings/${code}/proof`, 404, "Not Found");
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
    this._logRequest("PATCH", `/api/bookings/${code}/proof`, 200, "Proof Uploaded");
    return { status: 200, message: "Bukti transfer berhasil diunggah", data: db.bookings[idx] };
  }

  async verifyBooking(code, { approved, assignedRoom }) {
    const sb = this._getSb();
    if (sb) {
      const clean = code.trim().toUpperCase();
      const { data: existing } = await sb.from("bookings").select("building").ilike("id", clean).maybeSingle();
      if (!existing) return { status: 404, message: "Data tidak ditemukan" };

      const patch = approved
        ? {
            status: "Terverifikasi",
            room_numbers: assignedRoom || `${existing.building.replace("Gedung ", "")}-Auto`,
            updated_at: new Date().toISOString()
          }
        : {
            status: "Menunggu Pembayaran",
            proof_file: null,
            proof_url: null,
            room_numbers: "Bukti Ditolak - Upload Ulang",
            updated_at: new Date().toISOString()
          };
      const { data, error } = await sb.from("bookings").update(patch).ilike("id", clean).select().single();
      if (error) return { status: 500, message: error.message };
      this._logRequest("PATCH", `supabase/bookings/${clean}/verify`, 200, approved ? "Approved" : "Rejected");
      return { status: 200, data: window.mapBookingFromDb(data) };
    }
    await this._delay();
    const db = this._readDb();
    const idx = db.bookings.findIndex((b) => b.id.toUpperCase() === code.trim().toUpperCase());
    if (idx === -1) return { status: 404, message: "Data tidak ditemukan" };

    if (approved) {
      db.bookings[idx].status = "Terverifikasi";
      db.bookings[idx].roomNumbers =
        assignedRoom || `${db.bookings[idx].building.replace("Gedung ", "")}-Auto`;
    } else {
      db.bookings[idx].status = "Menunggu Pembayaran";
      db.bookings[idx].proofFile = null;
      db.bookings[idx].roomNumbers = "Bukti Ditolak - Upload Ulang";
    }

    this._writeDb(db);
    this._logRequest("PATCH", `/api/bookings/${code}/verify`, 200, approved ? "Approved" : "Rejected");
    return { status: 200, data: db.bookings[idx] };
  }

  async getDashboardKPIs() {
    await this._delay();
    const db = (await this._fetchSupabaseDb()) || this._readDb();

    const verifiedBookings = db.bookings.filter((b) => b.status === "Terverifikasi");
    const pendingBookings = db.bookings.filter((b) => b.status === "Menunggu Verifikasi");

    const occupiedRooms = verifiedBookings.reduce((sum, b) => sum + Number(b.roomsCount || 0), 0);
    const availableRooms = Math.max(0, db.totalCapacity - occupiedRooms);
    const occupancyRate = ((occupiedRooms / db.totalCapacity) * 100).toFixed(1);

    const verifiedRevenue = verifiedBookings.reduce((sum, b) => sum + Number(b.totalAmount || 0), 0);
    const pendingRevenue = pendingBookings.reduce((sum, b) => sum + Number(b.totalAmount || 0), 0);
    const operationalAllowance = Math.round(verifiedRevenue * 0.4);
    const cleaningRatio = (db.totalCapacity / db.cleaningStaffCount).toFixed(1);

    const byProgram = {};
    verifiedBookings.forEach((b) => {
      byProgram[b.programCategory] = (byProgram[b.programCategory] || 0) + Number(b.roomsCount || 0);
    });

    this._logRequest("GET", "/api/kpis", 200, `Occupancy ${occupancyRate}%`);
    return {
      status: 200,
      data: {
        totalCapacity: db.totalCapacity,
        occupiedRooms,
        availableRooms,
        occupancyRate,
        verifiedRevenue,
        pendingRevenue,
        operationalAllowance,
        cleaningRatio,
        byProgram,
        tickets: db.maintenanceTickets
      }
    };
  }

  /**
   * GET /api/analytics/monthly
   * Agregasi statistik bulanan, pendapatan, skema, dan segmen program
   */
  async getMonthlyAnalytics({ period = "FULL_YEAR_2026", scheme = "ALL" } = {}) {
    await this._delay();
    const db = (await this._fetchSupabaseDb()) || this._readDb();

    const filteredBookings = db.bookings.filter(
      (b) => scheme === "ALL" || b.scheme === scheme
    );

    const q4Months = [
      { monthKey: "2026-10", label: "Okt" },
      { monthKey: "2026-11", label: "Nov" },
      { monthKey: "2026-12", label: "Des" }
    ];

    const liveQ4Series = q4Months.map((m) => {
      const monthItems = filteredBookings.filter((b) =>
        (b.createdAt || "").startsWith(m.monthKey)
      );
      const verified = monthItems.filter((b) => b.status === "Terverifikasi");
      const pending = monthItems.filter((b) => b.status !== "Terverifikasi");

      const verifiedRevenue = verified.reduce((s, b) => s + Number(b.totalAmount || 0), 0);
      const pendingRevenue = pending.reduce((s, b) => s + Number(b.totalAmount || 0), 0);
      const rooms = verified.reduce((s, b) => s + Number(b.roomsCount || 0), 0);

      return {
        monthKey: m.monthKey,
        label: m.label,
        verifiedRevenue,
        pendingRevenue,
        rooms,
        bookingsCount: monthItems.length,
        isLiveData: true
      };
    });

    let series = [];
    if (period === "Q4_LIVE") {
      series = liveQ4Series;
    } else {
      const scaleFactor = scheme === "ALL" ? 1 : scheme === "bulanan" ? 0.86 : 0.14;
      const histScaled = HISTORICAL_MONTHLY_2026.map((h) => ({
        ...h,
        verifiedRevenue: Math.round(h.verifiedRevenue * scaleFactor),
        rooms: Math.max(1, Math.round(h.rooms * scaleFactor)),
        isLiveData: false
      }));
      series = [...histScaled, ...liveQ4Series];
    }

    const totalVerifiedRevenue = series.reduce((s, m) => s + m.verifiedRevenue, 0);
    const totalPendingRevenue = series.reduce((s, m) => s + m.pendingRevenue, 0);
    const totalRoomsBooked = series.reduce((s, m) => s + m.rooms, 0);
    const totalTransactions = series.reduce((s, m) => s + m.bookingsCount, 0);

    // Breakdown pendapatan per program dari transaksi aktif
    const revenueByProgram = {};
    filteredBookings
      .filter((b) => b.status === "Terverifikasi")
      .forEach((b) => {
        revenueByProgram[b.programCategory] =
          (revenueByProgram[b.programCategory] || 0) + Number(b.totalAmount || 0);
      });

    this._logRequest("GET", "/api/analytics/monthly", 200, `${period} (${scheme})`);
    return {
      status: 200,
      data: {
        series,
        summary: {
          totalVerifiedRevenue,
          totalPendingRevenue,
          totalRoomsBooked,
          totalTransactions,
          avgMonthlyRevenue: Math.round(totalVerifiedRevenue / Math.max(1, series.length)),
          avgBookingValue: Math.round(totalVerifiedRevenue / Math.max(1, totalTransactions)),
          operationalShare40: Math.round(totalVerifiedRevenue * 0.4),
          centralShare60: Math.round(totalVerifiedRevenue * 0.6)
        },
        revenueByProgram
      }
    };
  }

  /**
   * GET & PATCH /api/chatbot/config
   */
  async getChatbotConfig() {
    const sb = this._getSb();
    if (sb) {
      const { data } = await sb.from("dorm_settings").select("chatbot_config").eq("id", 1).maybeSingle();
      if (data?.chatbot_config) {
        const cfg = { ...DEFAULT_CHATBOT_CONFIG, ...data.chatbot_config };
        this._logRequest("GET", "supabase/chatbot_config", 200, cfg.model);
        return { status: 200, data: cfg };
      }
    }
    await this._delay();
    const db = this._readDb();
    this._logRequest("GET", "/api/chatbot/config", 200, db.chatbotConfig.model);
    return { status: 200, data: db.chatbotConfig };
  }

  async updateChatbotConfig(newConfig) {
    const sb = this._getSb();
    if (sb) {
      const current = (await this.getChatbotConfig()).data;
      const merged = { ...current, ...newConfig, updatedAt: new Date().toISOString() };
      const { data: savedRow, error } = await sb
        .from("dorm_settings")
        .update({ chatbot_config: merged, updated_at: new Date().toISOString() })
        .eq("id", 1)
        .select("id")
        .maybeSingle();
      if (error) throw error;
      if (savedRow) {
        this._logRequest("PATCH", "supabase/chatbot_config", 200, `${merged.model} (temp=${merged.temperature})`);
        return { status: 200, message: "Konfigurasi DORA AI disimpan ke Supabase", data: merged };
      }
      throw new Error("Pengaturan dorm_settings tidak ditemukan atau akses update ditolak.");
    }
    await this._delay();
    const db = this._readDb();
    db.chatbotConfig = {
      ...db.chatbotConfig,
      ...newConfig,
      updatedAt: new Date().toISOString()
    };
    this._writeDb(db);
    this._logRequest(
      "PATCH",
      "/api/chatbot/config",
      200,
      `${db.chatbotConfig.model} (temp=${db.chatbotConfig.temperature})`
    );
    return { status: 200, message: "Konfigurasi DORA AI disimpan", data: db.chatbotConfig };
  }

  async resetChatbotConfig() {
    const sb = this._getSb();
    if (sb) {
      const { data, error } = await sb.from("dorm_settings")
        .update({ chatbot_config: DEFAULT_CHATBOT_CONFIG, updated_at: new Date().toISOString() })
        .eq("id", 1).select("id").maybeSingle();
      if (error) throw error;
      if (!data) throw new Error("Pengaturan dorm_settings tidak ditemukan atau akses update ditolak.");
      return { status: 200, data: DEFAULT_CHATBOT_CONFIG };
    }
    await this._delay();
    const db = this._readDb();
    db.chatbotConfig = { ...DEFAULT_CHATBOT_CONFIG };
    this._writeDb(db);
    this._logRequest("POST", "/api/chatbot/reset", 200, "Reset to default prompt");
    return { status: 200, data: db.chatbotConfig };
  }

  async addMaintenanceTicket(location, issue) {
    const sb = this._getSb();
    if (sb) {
      const { data: existing } = await sb.from("maintenance_tickets").select("id");
      const nextId = `TKT-${String((existing || []).length + 1).padStart(2, "0")}`;
      await sb.from("maintenance_tickets").insert({
        id: nextId,
        location,
        issue,
        priority: "Sedang",
        status: "Terbuka"
      });
      const { data: allTickets } = await sb
        .from("maintenance_tickets")
        .select("*")
        .order("created_at", { ascending: false });
      this._logRequest("POST", "supabase/tickets", 201, nextId);
      return { status: 201, data: allTickets || [] };
    }
    const db = this._readDb();
    const nextId = `TKT-${String(db.maintenanceTickets.length + 1).padStart(2, "0")}`;
    db.maintenanceTickets.unshift({
      id: nextId,
      location,
      issue,
      priority: "Sedang",
      status: "Terbuka"
    });
    this._writeDb(db);
    this._logRequest("POST", "/api/tickets", 201, nextId);
    return { status: 201, data: db.maintenanceTickets };
  }

  async toggleTicketStatus(ticketId) {
    const sb = this._getSb();
    if (sb) {
      const { data: curr } = await sb.from("maintenance_tickets").select("status").eq("id", ticketId).maybeSingle();
      if (curr) {
        const nextStatus = curr.status === "Selesai" ? "Dalam Proses" : "Selesai";
        await sb.from("maintenance_tickets").update({ status: nextStatus }).eq("id", ticketId);
        this._logRequest("PATCH", `supabase/tickets/${ticketId}`, 200, nextStatus);
      }
      const { data: allTickets } = await sb
        .from("maintenance_tickets")
        .select("*")
        .order("created_at", { ascending: false });
      return { status: 200, data: allTickets || [] };
    }
    const db = this._readDb();
    const t = db.maintenanceTickets.find((item) => item.id === ticketId);
    if (t) {
      t.status = t.status === "Selesai" ? "Dalam Proses" : "Selesai";
      this._writeDb(db);
      this._logRequest("PATCH", `/api/tickets/${ticketId}`, 200, t.status);
    }
    return { status: 200, data: db.maintenanceTickets };
  }

  async resetDatabase() {
    localStorage.setItem(API_CONFIG.STORAGE_KEY, JSON.stringify(INITIAL_DATABASE));
    this._logRequest("POST", "/api/reset", 200, "Database reset to initial state");
    return { status: 200 };
  }

  getRawDatabase() {
    return this._readDb();
  }

  getLogs() {
    return this.logs;
  }
}

/**
 * ============================================================================
 * AUTHENTICATION & ROLE-BASED ACCESS CONTROL (RBAC) — SIM-DORM UPI
 * ============================================================================
 */
const AUTH_SESSION_KEY = "sim_dorm_upi_admin_session_v1";

const ADMIN_ACCOUNTS = [
  {
    id: "USR-001",
    email: "suci@upi.edu",
    username: "bu.suci",
    password: "upi2026",
    fullName: "Bu Suci",
    roleTitle: "Kepala Pengelola Dormitory",
    roleCode: "DAILY_OPERATOR",
    allowedModules: ["screen-admin", "screen-analytics", "screen-chatbot"],
    defaultModule: "screen-admin",
    accessLabel: "Pengelola Operasional"
  },
  {
    id: "USR-002",
    email: "leni@upi.edu",
    username: "dr.leni",
    password: "upi2026",
    fullName: "Dr. Leni Anggraini",
    roleTitle: "Kepala Seksi Asrama",
    roleCode: "EXECUTIVE",
    allowedModules: ["screen-dashboard", "screen-analytics"],
    defaultModule: "screen-dashboard",
    accessLabel: "Pimpinan / Eksekutif"
  },
  {
    id: "USR-003",
    email: "dirbisnis@upi.edu",
    username: "kadiv.bisnis",
    password: "upi2026",
    fullName: "Kadiv Direktorat Bisnis",
    roleTitle: "Direktorat Bisnis UPI",
    roleCode: "SUPER_ADMIN",
    allowedModules: ["screen-dashboard", "screen-analytics", "screen-admin", "screen-chatbot"],
    defaultModule: "screen-dashboard",
    accessLabel: "Direktorat Bisnis (Full)"
  }
];

MockBackendService.prototype.getRegisteredAccounts = function () {
  return ADMIN_ACCOUNTS.map(({ password, ...safe }) => safe);
};

MockBackendService.prototype.authenticateAdmin = async function ({ identifier, password, targetModule }) {
  await this._delay();
  const cleanId = (identifier || "").trim().toLowerCase();
  const sb = this._getSb();

  let account = ADMIN_ACCOUNTS.find(
    (acc) => acc.email.toLowerCase() === cleanId || acc.username.toLowerCase() === cleanId
  );

  if (sb && cleanId) {
    const { data: profile } = await sb
      .from("admin_profiles")
      .select("*")
      .or(`email.ilike.${cleanId},username.ilike.${cleanId}`)
      .maybeSingle();

    if (profile) {
      // Coba login via Supabase Auth jika akun sudah didaftarkan di Authentication -> Users
      const { data: authData, error: authErr } = await sb.auth.signInWithPassword({
        email: profile.email,
        password
      });
      const fallbackPass = account ? account.password : "upi2026";
      if (!authErr && authData?.session) {
        account = {
          id: profile.id,
          email: profile.email,
          username: profile.username,
          password,
          fullName: profile.full_name,
          roleTitle: profile.role_title,
          roleCode: profile.role_code,
          allowedModules: profile.allowed_modules,
          defaultModule: profile.default_module,
          accessLabel: profile.access_label
        };
      } else if (password === fallbackPass) {
        account = {
          id: profile.id,
          email: profile.email,
          username: profile.username,
          password: fallbackPass,
          fullName: profile.full_name,
          roleTitle: profile.role_title,
          roleCode: profile.role_code,
          allowedModules: profile.allowed_modules,
          defaultModule: profile.default_module,
          accessLabel: profile.access_label
        };
      } else {
        account = null;
      }
    }
  }

  if (!account || account.password !== password) {
    this._logRequest("POST", "/api/auth/login", 401, `Invalid credentials (${cleanId || "empty"})`);
    return {
      status: 401,
      message: "Email/Username atau kata sandi tidak terdaftar."
    };
  }

  const chosenModule =
    targetModule && account.allowedModules.includes(targetModule)
      ? targetModule
      : account.defaultModule;

  const session = {
    token: `UPI-SESS-${Date.now()}`,
    loggedInAt: new Date().toISOString(),
    user: {
      id: account.id,
      email: account.email,
      fullName: account.fullName,
      roleTitle: account.roleTitle,
      roleCode: account.roleCode,
      allowedModules: account.allowedModules,
      activeModule: chosenModule,
      accessLabel: account.accessLabel
    }
  };

  sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
  this._logRequest("POST", "/api/auth/login", 200, `${account.fullName} -> ${chosenModule}`);
  return {
    status: 200,
    message: `Verifikasi berhasil. Mengarahkan ${account.fullName}...`,
    data: session
  };
};

MockBackendService.prototype.getCurrentSession = function () {
  try {
    const raw = sessionStorage.getItem(AUTH_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
};

MockBackendService.prototype.setActiveModule = function (moduleId) {
  const session = this.getCurrentSession();
  if (!session) return false;
  if (!session.user.allowedModules.includes(moduleId)) return false;
  session.user.activeModule = moduleId;
  sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
  return true;
};

MockBackendService.prototype.logoutAdmin = function () {
  sessionStorage.removeItem(AUTH_SESSION_KEY);
  this._logRequest("POST", "/api/auth/logout", 200, "Session cleared");
};

window.MockBackend = new MockBackendService();
