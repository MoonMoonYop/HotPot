import { supabase } from "../supabaseClient";

// --- ROOM TYPES ---
export async function fetchRoomTypes() {
  const { data, error } = await supabase
    .from("tipe_kamar")
    .select("*")
    .order("id_tipe", { ascending: true });

  if (error) {
    throw new Error(error.message || "Gagal memuat tipe kamar");
  }

  return { ok: true, data: data || [] };
}

export async function updateRoomType(idTipe, payload) {
  const { data, error } = await supabase
    .from("tipe_kamar")
    .update(payload)
    .eq("id_tipe", idTipe)
    .select()
    .single();

  if (error) {
    throw new Error(error.message || "Gagal memperbarui tipe kamar");
  }

  return { ok: true, data };
}

// --- ROOMS ---
export async function fetchAllRooms() {
  const { data, error } = await supabase
    .from("kamar")
    .select("*, tipe_kamar(*)")
    .order("id_kamar", { ascending: true });

  if (error) {
    throw new Error(error.message || "Gagal memuat daftar kamar");
  }

  return { ok: true, data: data || [] };
}

export async function updateRoomStatus(idKamar, statusKamar) {
  const { data, error } = await supabase
    .from("kamar")
    .update({ status_kamar: statusKamar })
    .eq("id_kamar", idKamar)
    .select()
    .single();

  if (error) {
    throw new Error(error.message || "Gagal memperbarui status kamar");
  }

  return { ok: true, data };
}

export async function fetchAvailableRooms(checkin, checkout) {
  const { data: allRooms, error: roomErr } = await supabase
    .from("kamar")
    .select("*, tipe_kamar(*)")
    .eq("status_kamar", "tersedia")
    .order("nomor_kamar", { ascending: true });

  if (roomErr) {
    throw new Error(roomErr.message || "Gagal memuat daftar kamar");
  }

  if (!checkin || !checkout) {
    return { ok: true, data: allRooms || [] };
  }

  const { data: overlapping, error: resErr } = await supabase
    .from("detail_reservasi_kamar")
    .select("id_kamar, reservasi!inner(tanggal_checkin, tanggal_checkout, status_reservasi)")
    .neq("reservasi.status_reservasi", "cancelled")
    .lt("reservasi.tanggal_checkin", checkout)
    .gt("reservasi.tanggal_checkout", checkin);

  if (resErr) {
    throw new Error(resErr.message || "Gagal memeriksa ketersediaan kamar");
  }

  const bookedRoomIds = new Set((overlapping || []).map((item) => item.id_kamar));
  const available = (allRooms || []).filter((room) => !bookedRoomIds.has(room.id_kamar));

  return { ok: true, data: available };
}

// --- BOOKINGS ---
export async function fetchBookings(status = "") {
  let query = supabase
    .from("reservasi")
    .select("*, detail_reservasi_kamar(*, kamar(*, tipe_kamar(*))), pembayaran(*)")
    .order("id_reservasi", { ascending: false });

  if (status) {
    query = query.eq("status_reservasi", status);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(error.message || "Gagal memuat data reservasi");
  }

  return { ok: true, data: data || [] };
}

export async function createBooking(bookingData) {
  const {
    id_user = null,
    kode_booking,
    nama_tamu,
    email_tamu,
    no_hp_tamu,
    tanggal_checkin,
    tanggal_checkout,
    jumlah_tamu = 1,
    total_bayar,
    catatan = "",
    id_kamar,
    jumlah_malam,
    harga_per_malam,
    subtotal,
    metode_pembayaran = "transfer_bank",
  } = bookingData;

  const generatedCode =
    kode_booking || `HOS-${Date.now().toString().slice(-6)}`;

  const { data: reservasi, error: revError } = await supabase
    .from("reservasi")
    .insert([
      {
        id_user,
        kode_booking: generatedCode,
        nama_tamu,
        email_tamu,
        no_hp_tamu,
        tanggal_checkin,
        tanggal_checkout,
        jumlah_tamu,
        status_reservasi: "pending",
        total_bayar,
        catatan,
      },
    ])
    .select()
    .single();

  if (revError) {
    throw new Error(revError.message || "Gagal membuat reservasi");
  }

  if (id_kamar) {
    const { error: detailError } = await supabase
      .from("detail_reservasi_kamar")
      .insert([
        {
          id_reservasi: reservasi.id_reservasi,
          id_kamar,
          jumlah_malam: jumlah_malam || 1,
          harga_per_malam: harga_per_malam || total_bayar,
          subtotal: subtotal || total_bayar,
        },
      ]);

    if (detailError) {
      throw new Error(detailError.message || "Gagal menyimpan detail kamar");
    }
  }

  const { error: payError } = await supabase
    .from("pembayaran")
    .insert([
      {
        id_reservasi: reservasi.id_reservasi,
        metode_pembayaran,
        jumlah_bayar: total_bayar,
        status_pembayaran: "pending",
      },
    ]);

  if (payError) {
    throw new Error(payError.message || "Gagal mencatat pembayaran");
  }

  return { ok: true, data: reservasi };
}

export async function updateBookingStatus(idReservasi, status_reservasi, petugas_id = null) {
  const updatePayload = { status_reservasi };
  if (petugas_id !== null) {
    updatePayload.petugas_id = petugas_id;
  }

  const { data, error } = await supabase
    .from("reservasi")
    .update(updatePayload)
    .eq("id_reservasi", idReservasi)
    .select()
    .single();

  if (error) {
    throw new Error(error.message || "Gagal memperbarui status reservasi");
  }

  return { ok: true, data };
}

// --- PAYMENTS ---
export async function fetchPayments() {
  const { data, error } = await supabase
    .from("pembayaran")
    .select("*, reservasi(kode_booking, nama_tamu, email_tamu, no_hp_tamu)")
    .order("id_pembayaran", { ascending: false });

  if (error) {
    throw new Error(error.message || "Gagal memuat data pembayaran");
  }

  return { ok: true, data: data || [] };
}

export async function createPayment(paymentPayload) {
  const { data, error } = await supabase
    .from("pembayaran")
    .insert([paymentPayload])
    .select()
    .single();

  if (error) {
    throw new Error(error.message || "Gagal mencatat pembayaran");
  }

  return { ok: true, data };
}

export async function updatePaymentStatus(idPembayaran, statusPembayaran) {
  const { data, error } = await supabase
    .from("pembayaran")
    .update({ status_pembayaran: statusPembayaran })
    .eq("id_pembayaran", idPembayaran)
    .select()
    .single();

  if (error) {
    throw new Error(error.message || "Gagal memperbarui status pembayaran");
  }

  return { ok: true, data };
}

// --- REVIEWS ---
export async function fetchReviews() {
  const { data, error } = await supabase
    .from("ulasan")
    .select("*")
    .order("id_ulasan", { ascending: false });

  if (error) {
    throw new Error(error.message || "Gagal memuat data ulasan");
  }

  return { ok: true, data: data || [] };
}

export async function updateReviewVisibility(idUlasan, tampil) {
  const { data, error } = await supabase
    .from("ulasan")
    .update({ tampil })
    .eq("id_ulasan", idUlasan)
    .select()
    .single();

  if (error) {
    throw new Error(error.message || "Gagal mengubah visibilitas ulasan");
  }

  return { ok: true, data };
}
