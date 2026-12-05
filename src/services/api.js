const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

async function apiRequest(endpoint, options = {}) {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await res.json();

  if (!res.ok || payload.ok === false) {
    throw new Error(payload.message || `Gagal memproses permintaan (${res.status})`);
  }

  return payload;
}

// --- ROOMS ---
export function fetchRoomTypes() {
  return apiRequest("/rooms/types");
}

export function fetchAvailableRooms(checkin, checkout) {
  const params = new URLSearchParams({ checkin, checkout });
  return apiRequest(`/rooms/availability?${params.toString()}`);
}

// --- BOOKINGS ---
export function fetchBookings(status = "") {
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  return apiRequest(`/bookings${query}`);
}

export function createBooking(bookingData) {
  return apiRequest("/bookings", {
    method: "POST",
    body: JSON.stringify(bookingData),
  });
}

export function updateBookingStatus(idReservasi, status_reservasi, petugas_id = null) {
  return apiRequest(`/bookings/${idReservasi}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status_reservasi, petugas_id }),
  });
}