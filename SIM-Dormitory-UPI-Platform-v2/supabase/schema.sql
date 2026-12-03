-- ============================================================================
-- SUPABASE SCHEMA & SEED — SIM-DORM UPI
-- Jalankan seluruh script ini di Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. Tabel Pengaturan Dormitory & Konfigurasi DORA AI
CREATE TABLE IF NOT EXISTS public.dorm_settings (
  id INTEGER PRIMARY KEY DEFAULT 1,
  total_capacity INTEGER NOT NULL DEFAULT 200,
  cleaning_staff_count INTEGER NOT NULL DEFAULT 11,
  technician_count INTEGER NOT NULL DEFAULT 1,
  chatbot_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT single_row CHECK (id = 1)
);

-- 2. Tabel Reservasi / Bookings
CREATE TABLE IF NOT EXISTS public.bookings (
  id TEXT PRIMARY KEY,
  created_at DATE NOT NULL DEFAULT CURRENT_DATE,
  booker_name TEXT NOT NULL,
  program_category TEXT NOT NULL,
  origin_region TEXT,
  contact_phone TEXT,
  building TEXT NOT NULL,
  room_numbers TEXT NOT NULL DEFAULT 'Belum Dialokasikan',
  rooms_count INTEGER NOT NULL DEFAULT 1,
  guests_count INTEGER NOT NULL DEFAULT 2,
  scheme TEXT NOT NULL CHECK (scheme IN ('harian', 'bulanan')),
  duration INTEGER NOT NULL DEFAULT 1,
  total_amount BIGINT NOT NULL,
  va_number TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Menunggu Pembayaran',
  proof_file TEXT,
  proof_url TEXT,
  sender_bank TEXT,
  transfer_date DATE,
  paid_amount BIGINT,
  notes TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Tabel Tiket Pemeliharaan (Maintenance Tickets)
CREATE TABLE IF NOT EXISTS public.maintenance_tickets (
  id TEXT PRIMARY KEY,
  location TEXT NOT NULL,
  issue TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'Sedang',
  status TEXT NOT NULL DEFAULT 'Terbuka',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Tabel Profil Admin & RBAC
CREATE TABLE IF NOT EXISTS public.admin_profiles (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  username TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role_title TEXT NOT NULL,
  role_code TEXT NOT NULL,
  allowed_modules TEXT[] NOT NULL,
  default_module TEXT NOT NULL,
  access_label TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- Catatan: Policy di bawah mengizinkan akses anon/authenticated untuk kebutuhan
-- prototipe & tugas kuliah. Untuk produksi, batasi INSERT/UPDATE admin hanya
-- untuk role authenticated.
-- ============================================================================

ALTER TABLE public.dorm_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.maintenance_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read dorm_settings" ON public.dorm_settings;
CREATE POLICY "Public read dorm_settings" ON public.dorm_settings FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public update dorm_settings" ON public.dorm_settings;
CREATE POLICY "Public update dorm_settings" ON public.dorm_settings FOR UPDATE USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public read bookings" ON public.bookings;
CREATE POLICY "Public read bookings" ON public.bookings FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public insert bookings" ON public.bookings;
CREATE POLICY "Public insert bookings" ON public.bookings FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public update bookings" ON public.bookings;
CREATE POLICY "Public update bookings" ON public.bookings FOR UPDATE USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public read tickets" ON public.maintenance_tickets;
CREATE POLICY "Public read tickets" ON public.maintenance_tickets FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public insert tickets" ON public.maintenance_tickets;
CREATE POLICY "Public insert tickets" ON public.maintenance_tickets FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public update tickets" ON public.maintenance_tickets;
CREATE POLICY "Public update tickets" ON public.maintenance_tickets FOR UPDATE USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public read admin_profiles" ON public.admin_profiles;
CREATE POLICY "Public read admin_profiles" ON public.admin_profiles FOR SELECT USING (true);

-- ============================================================================
-- STORAGE BUCKET UNTUK BUKTI TRANSFER
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('payment-proofs', 'payment-proofs', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public upload payment proofs" ON storage.objects;
CREATE POLICY "Public upload payment proofs"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'payment-proofs');

DROP POLICY IF EXISTS "Public read payment proofs" ON storage.objects;
CREATE POLICY "Public read payment proofs"
ON storage.objects FOR SELECT
USING (bucket_id = 'payment-proofs');

-- ============================================================================
-- SEED DATA AWAL
-- ============================================================================

INSERT INTO public.dorm_settings (id, total_capacity, cleaning_staff_count, technician_count, chatbot_config)
VALUES (
  1,
  200,
  11,
  1,
  '{
    "isEnabled": true,
    "botName": "DORA AI (Dormitory Assistant)",
    "provider": "google",
    "model": "gemini-2.5-flash",
    "temperature": 0.2,
    "maxTokens": 1024,
    "languageMode": "bilingual_id_en",
    "fallbackWhatsapp": "6281220001954",
    "greetingMessage": "Halo! Saya DORA AI, asisten virtual resmi Dormitory UPI. Ada yang bisa saya bantu terkait tarif kamar, fasilitas, atau pembayaran VA SINTAG?",
    "includeLiveRates": true,
    "includeVaGuide": true,
    "includeLiveAvailability": true
  }'::jsonb
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.admin_profiles (id, email, username, full_name, role_title, role_code, allowed_modules, default_module, access_label)
VALUES
  ('USR-001', 'suci@upi.edu', 'bu.suci', 'Bu Suci', 'Kepala Pengelola Dormitory', 'DAILY_OPERATOR', ARRAY['screen-admin', 'screen-analytics', 'screen-chatbot'], 'screen-admin', 'Pengelola Operasional'),
  ('USR-002', 'leni@upi.edu', 'dr.leni', 'Dr. Leni Anggraini', 'Kepala Seksi Asrama', 'EXECUTIVE', ARRAY['screen-dashboard', 'screen-analytics'], 'screen-dashboard', 'Pimpinan / Eksekutif'),
  ('USR-003', 'dirbisnis@upi.edu', 'kadiv.bisnis', 'Kadiv Direktorat Bisnis', 'Direktorat Bisnis UPI', 'SUPER_ADMIN', ARRAY['screen-dashboard', 'screen-analytics', 'screen-admin', 'screen-chatbot'], 'screen-dashboard', 'Direktorat Bisnis (Full)')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.bookings (id, created_at, booker_name, program_category, origin_region, contact_phone, building, room_numbers, rooms_count, guests_count, scheme, duration, total_amount, va_number, status, proof_file, sender_bank, transfer_date)
VALUES
  ('DRM-2026-001', '2026-10-01', 'Azizbek Karimov (PIC Uzbekistan)', 'Mahasiswa Internasional (DKUI)', 'Uzbekistan', '+998901234501', 'Gedung A', 'A-101 s.d. A-111 (11 Kamar)', 11, 22, 'bulanan', 6, 99000000, '880120260001', 'Terverifikasi', 'transfer_dkui_uzbek_batch1.pdf', 'BNI Internasional', '2026-10-02'),
  ('DRM-2026-002', '2026-10-03', 'Chen Wei (PIC Delegasi China)', 'Mahasiswa Internasional (DKUI)', 'China', '081298001102', 'Gedung A', 'A-112 s.d. A-116 (5 Kamar)', 5, 10, 'bulanan', 6, 45000000, '880120260002', 'Terverifikasi', 'bukti_va_china_dkui.jpg', 'Mandiri Livin', '2026-10-04'),
  ('DRM-2026-003', '2026-10-05', 'Haruto Takahashi', 'Mahasiswa Internasional (DKUI)', 'Jepang', '081322001103', 'Gedung A', 'A-117', 1, 2, 'bulanan', 4, 6000000, '880120260003', 'Terverifikasi', 'struk_va_takahashi.png', 'BNI Mobile', '2026-10-05'),
  ('DRM-2026-004', '2026-10-06', 'Amina Juma', 'Mahasiswa Internasional (DKUI)', 'Tanzania', '081322001104', 'Gedung A', 'A-118', 1, 2, 'bulanan', 6, 9000000, '880120260004', 'Terverifikasi', 'va_tanzania_dkui.pdf', 'BNI Teller', '2026-10-07'),
  ('DRM-2026-005', '2026-10-07', 'Nurlan Suleimenov', 'Mahasiswa Internasional (DKUI)', 'Kazakhstan', '081322001105', 'Gedung A', 'A-119', 1, 2, 'bulanan', 6, 9000000, '880120260005', 'Terverifikasi', 'bukti_kazakhstan.jpg', 'BNI Mobile', '2026-10-08'),
  ('DRM-2026-006', '2026-10-10', 'Yohanes Kogoya (PIC Gasing Papua Batch 1)', 'Program Gasing (Nasional)', 'Papua Pegunungan', '081248002201', 'Gedung A', 'A-201 s.d. A-220 (20 Kamar)', 20, 40, 'bulanan', 3, 90000000, '880120260006', 'Terverifikasi', 'sp2d_gasing_papua_b1.pdf', 'Transfer Instansi / Bendahara', '2026-10-12'),
  ('DRM-2026-007', '2026-10-12', 'Maria Wenda (PIC Gasing Daerah Terluar Batch 2)', 'Program Gasing (Nasional)', 'Papua Selatan & NTT', '081248002202', 'Gedung A', 'A-301 s.d. A-320 (20 Kamar)', 20, 40, 'bulanan', 3, 90000000, '880120260007', 'Terverifikasi', 'sp2d_gasing_papua_b2.pdf', 'Transfer Instansi / Bendahara', '2026-10-14'),
  ('DRM-2026-008', '2026-10-15', 'Dedi Kurniawan (PIC SMK Go Global Jepang)', 'SMK Go Global', 'Jawa Barat', '085721003301', 'Gedung B', 'B-101 s.d. B-115 (15 Kamar)', 15, 30, 'bulanan', 2, 45000000, '880120260008', 'Terverifikasi', 'bukti_va_smk_jepang.pdf', 'Mandiri Livin', '2026-10-16'),
  ('DRM-2026-013', '2026-11-15', 'Farhod Rustamov (Short Course DKUI)', 'Mahasiswa Internasional (DKUI)', 'Uzbekistan', '081399001113', 'Gedung A', 'Menunggu Alokasi', 2, 4, 'bulanan', 1, 3000000, '880120260013', 'Menunggu Verifikasi', 'transfer_farhod_sintag.jpg', 'BNI Mobile', '2026-11-16'),
  ('DRM-2026-016', '2026-11-23', 'Rombongan Pelatihan Guru Daerah 3T', 'Program Gasing (Nasional)', 'Maluku Utara', '081299887716', 'Gedung A', 'Belum Dialokasikan', 8, 16, 'harian', 4, 9600000, '880120260016', 'Menunggu Pembayaran', NULL, NULL, NULL),
  ('DRM-2026-017', '2026-11-25', 'Nadia Putri (Tamu Wisuda UPI)', 'Tamu Kerjasama / Umum', 'Bekasi', '087811223317', 'Gedung B', 'Belum Dialokasikan', 2, 4, 'harian', 2, 1200000, '880120260017', 'Menunggu Pembayaran', NULL, NULL, NULL),
  ('DRM-2026-018', '2026-11-26', 'Delegasi Pertukaran Mahasiswa ASEAN', 'Mahasiswa Internasional (DKUI)', 'Malaysia', '081355667718', 'Gedung A', 'Belum Dialokasikan', 3, 6, 'harian', 5, 4500000, '880120260018', 'Menunggu Pembayaran', NULL, NULL, NULL)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.maintenance_tickets (id, location, issue, priority, status)
VALUES
  ('TKT-01', 'Gedung A - Lantai 2 (Koridor Timur)', 'Kebocoran pipa wastafel kamar mandi bersama', 'Tinggi', 'Dalam Proses'),
  ('TKT-02', 'Gedung B - Kamar B-108', 'Unit AC kurang dingin (perlu cuci & cek freon)', 'Sedang', 'Terbuka')
ON CONFLICT (id) DO NOTHING;
