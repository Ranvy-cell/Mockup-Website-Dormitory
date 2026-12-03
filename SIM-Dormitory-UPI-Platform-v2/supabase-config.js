/**
 * ============================================================================
 * KONFIGURASI SUPABASE — SIM-DORM UPI
 * ============================================================================
 * Isi SUPABASE_URL dan SUPABASE_ANON_KEY dari:
 * Supabase Dashboard -> Project Settings -> API
 *
 * Jika masih berisi placeholder, aplikasi otomatis berjalan dalam mode
 * fallback (localStorage mock) agar tampilan tetap bisa diuji.
 * ============================================================================
 */
window.SUPABASE_CONFIG = {
  SUPABASE_URL: "https://baaldrlvqzsspqizarvd.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_QekXQrgqjgOF1s4q3b5i-w_q9OXr7Ll",
  STORAGE_BUCKET: "payment-proofs"
};

window.isSupabaseConfigured = function () {
  const cfg = window.SUPABASE_CONFIG;
  return Boolean(
    cfg &&
      cfg.SUPABASE_URL &&
      cfg.SUPABASE_ANON_KEY &&
      !cfg.SUPABASE_URL.includes("YOUR_PROJECT_REF") &&
      !cfg.SUPABASE_ANON_KEY.includes("YOUR_SUPABASE_ANON_KEY") &&
      window.supabase &&
      typeof window.supabase.createClient === "function"
  );
};

window.getSupabaseClient = function () {
  if (!window.isSupabaseConfigured()) return null;
  if (!window.__supabaseClientInstance) {
    window.__supabaseClientInstance = window.supabase.createClient(
      window.SUPABASE_CONFIG.SUPABASE_URL,
      window.SUPABASE_CONFIG.SUPABASE_ANON_KEY
    );
  }
  return window.__supabaseClientInstance;
};

window.mapBookingFromDb = function (row) {
  if (!row) return null;
  return {
    id: row.id,
    createdAt: row.created_at,
    bookerName: row.booker_name,
    programCategory: row.program_category,
    originRegion: row.origin_region,
    contactPhone: row.contact_phone,
    building: row.building,
    roomNumbers: row.room_numbers,
    roomsCount: Number(row.rooms_count || 0),
    guestsCount: Number(row.guests_count || 0),
    scheme: row.scheme,
    duration: Number(row.duration || 0),
    totalAmount: Number(row.total_amount || 0),
    vaNumber: row.va_number,
    status: row.status,
    proofFile: row.proof_file,
    proofUrl: row.proof_url || null,
    senderBank: row.sender_bank,
    transferDate: row.transfer_date,
    paidAmount: row.paid_amount ? Number(row.paid_amount) : null,
    notes: row.notes || ""
  };
};
