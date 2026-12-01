import React, { useMemo, useState } from "react";
import { exportReservationsCSV, formatPKR } from "../services/api";
import { DownloadIcon, SearchIcon } from "../components/ui/Icons";

const STATUS_FILTERS = ["All", "CONFIRMED", "CHECKED_IN", "CHECKED_OUT", "CANCELLED"];

export default function ReservationsView({
  reservations,
  onOpenInvoice,
  onModifyReservation,
  onStatusChange,
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reservations.filter((r) => {
      if (statusFilter !== "All" && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.reservationId.toLowerCase().includes(q) ||
        r.customerName.toLowerCase().includes(q) ||
        r.roomNumber.toLowerCase().includes(q) ||
        r.roomType.toLowerCase().includes(q)
      );
    });
  }, [reservations, search, statusFilter]);

  return (
    <div className="page-stack">
      <section className="toolbar">
        <div className="chip-row">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              className={`chip ${statusFilter === st ? "active" : ""}`}
              onClick={() => setStatusFilter(st)}
            >
              {st === "All" ? "All Bookings" : st.replace("_", " ")}
            </button>
          ))}
        </div>

        <div className="toolbar-right">
          <div className="search-box search-wide">
            <SearchIcon />
            <input
              type="text"
              placeholder="Search by Reservation ID, Guest Name, or Room #..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button
            type="button"
            className="btn-secondary"
            disabled={filtered.length === 0}
            onClick={() => exportReservationsCSV(filtered)}
          >
            <DownloadIcon /> Export CSV
          </button>
        </div>
      </section>

      <section className="panel">
        {filtered.length ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Reservation ID</th>
                  <th>Guest &amp; Contact</th>
                  <th>Room</th>
                  <th>Check-In / Out</th>
                  <th>Nights</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.reservationId}>
                    <td className="mono">{r.reservationId}</td>
                    <td>
                      <strong>{r.customerName}</strong>
                      <div className="sub-text">{r.contactDetails}</div>
                    </td>
                    <td>
                      <strong>Room {r.roomNumber}</strong>
                      <div className="sub-text">{r.roomType}</div>
                    </td>
                    <td>
                      {r.startDate} → {r.endDate}
                    </td>
                    <td>{r.nights}</td>
                    <td>
                      <strong>{formatPKR(r.totalAmount)}</strong>
                    </td>
                    <td>
                      <span className={`status-badge status-${r.status.toLowerCase()}`}>
                        {r.status}
                      </span>
                    </td>
                    <td>
                      <div className="action-row">
                        <button
                          type="button"
                          className="btn-ghost"
                          onClick={() => onOpenInvoice(r.reservationId)}
                        >
                          Invoice
                        </button>
                        {r.status === "CONFIRMED" && (
                          <button
                            type="button"
                            className="btn-ghost-success"
                            onClick={() => onStatusChange(r.reservationId, "checkin")}
                          >
                            Check In
                          </button>
                        )}
                        {(r.status === "CONFIRMED" || r.status === "CHECKED_IN") && (
                          <>
                            <button
                              type="button"
                              className="btn-ghost"
                              onClick={() => onModifyReservation(r)}
                            >
                              Modify
                            </button>
                            <button
                              type="button"
                              className="btn-ghost-success"
                              onClick={() => onStatusChange(r.reservationId, "checkout")}
                            >
                              Check Out
                            </button>
                          </>
                        )}
                        {r.status === "CONFIRMED" && (
                          <button
                            type="button"
                            className="btn-ghost-danger"
                            onClick={() => onStatusChange(r.reservationId, "cancel")}
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">No reservations found matching your search or filter.</div>
        )}
      </section>
    </div>
  );
}
