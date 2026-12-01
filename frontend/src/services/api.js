const API_BASE = "/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
}

export const api = {
  getDashboard: () => request("/dashboard"),
  getRooms: (roomType = "All", availableOnly = false) => {
    const params = new URLSearchParams();
    if (roomType && roomType !== "All") params.set("roomType", roomType);
    if (availableOnly) params.set("availableOnly", "true");
    return request(`/rooms?${params.toString()}`);
  },
  addRoom: (payload) =>
    request("/rooms", { method: "POST", body: JSON.stringify(payload) }),
  updateRoom: (roomNumber, payload) =>
    request(`/rooms/${encodeURIComponent(roomNumber)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  getReservations: (search = "", status = "All") => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (status && status !== "All") params.set("status", status);
    return request(`/reservations?${params.toString()}`);
  },
  createReservation: (payload) =>
    request("/reservations", { method: "POST", body: JSON.stringify(payload) }),
  updateReservation: (reservationId, payload) =>
    request(`/reservations/${encodeURIComponent(reservationId)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  checkinReservation: (reservationId) =>
    request(`/reservations/${encodeURIComponent(reservationId)}/checkin`, { method: "POST" }),
  cancelReservation: (reservationId) =>
    request(`/reservations/${encodeURIComponent(reservationId)}/cancel`, { method: "POST" }),
  checkoutReservation: (reservationId) =>
    request(`/reservations/${encodeURIComponent(reservationId)}/checkout`, { method: "POST" }),
  getInvoice: (reservationId) =>
    request(`/reservations/${encodeURIComponent(reservationId)}/invoice`),
  getCustomers: (search = "") => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    return request(`/customers?${params.toString()}`);
  },
  createCustomer: (payload) =>
    request("/customers", { method: "POST", body: JSON.stringify(payload) }),
  updateCustomer: (customerId, payload) =>
    request(`/customers/${customerId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  getTickets: () => request("/tickets"),
  createTicket: (payload) =>
    request("/tickets", { method: "POST", body: JSON.stringify(payload) }),
  toggleTicket: (ticketId) =>
    request(`/tickets/${encodeURIComponent(ticketId)}/toggle`, { method: "POST" }),
};

export function formatPKR(amount) {
  return `PKR ${Number(amount || 0).toLocaleString("en-PK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function exportReservationsCSV(rows) {
  const headers = [
    "Reservation ID",
    "Guest Name",
    "Contact",
    "Room Number",
    "Room Type",
    "Check-In",
    "Check-Out",
    "Nights",
    "Total PKR",
    "Status",
  ];
  const escape = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
  const lines = [
    headers.map(escape).join(","),
    ...rows.map((r) =>
      [
        r.reservationId,
        r.customerName,
        r.contactDetails,
        r.roomNumber,
        r.roomType,
        r.startDate,
        r.endDate,
        r.nights,
        r.totalAmount,
        r.status,
      ]
        .map(escape)
        .join(",")
    ),
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `hotel-reservations-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
