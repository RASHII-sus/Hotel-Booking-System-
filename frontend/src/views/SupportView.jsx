import React, { useMemo, useState } from "react";
import { formatPKR } from "../services/api";
import TiltCard from "../components/ui/TiltCard";

export default function SupportView({
  summaries,
  tickets,
  onBookQuote,
  onCreateTicket,
  onToggleTicket,
}) {
  const [quoteTier, setQuoteTier] = useState("Deluxe");
  const [quoteNights, setQuoteNights] = useState(2);
  const [ticketGuest, setTicketGuest] = useState("");
  const [ticketRoom, setTicketRoom] = useState("");
  const [ticketCategory, setTicketCategory] = useState("Housekeeping");
  const [ticketMessage, setTicketMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const quoteSummary = useMemo(
    () => summaries.find((s) => s.roomType === quoteTier) || summaries[0],
    [summaries, quoteTier]
  );

  const handleSubmitTicket = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onCreateTicket({
        guestName: ticketGuest,
        roomNumber: ticketRoom || "Front Desk",
        category: ticketCategory,
        message: ticketMessage,
      });
      setTicketGuest("");
      setTicketRoom("");
      setTicketMessage("");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="support-grid">
      <div className="support-two-col">
        <section className="panel">
          <span className="eyebrow">24/7 Concierge</span>
          <h3>Customer Support &amp; Front Desk</h3>
          <p className="muted-copy">
            Round-the-clock hospitality desk for room service, late check-outs, upgrades, and
            maintenance requests.
          </p>
          <div className="support-cards">
            <TiltCard className="support-info-box">
              <span>Helpline</span>
              <strong>1-800-HOTEL-HELP</strong>
              <small>Available 24/7</small>
            </TiltCard>
            <TiltCard className="support-info-box">
              <span>Support Email</span>
              <strong>support@hotel.com</strong>
              <small>Response under 15 mins</small>
            </TiltCard>
          </div>

          <div className="quote-box">
            <span className="eyebrow">Instant Stay Quote Calculator</span>
            <div className="form-grid">
              <div className="form-field">
                <label>Room Tier</label>
                <select value={quoteTier} onChange={(e) => setQuoteTier(e.target.value)}>
                  {summaries.map((s) => (
                    <option key={s.roomType} value={s.roomType}>
                      {s.roomType} ({formatPKR(s.price)})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label>Number of Nights</label>
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={quoteNights}
                  onChange={(e) => setQuoteNights(Math.max(1, Number(e.target.value) || 1))}
                />
              </div>
            </div>
            <div className="booking-summary-box">
              <div>
                <span className="summary-label">Estimated Stay Total</span>
                <strong>{formatPKR((quoteSummary?.price || 0) * quoteNights)}</strong>
              </div>
              <button type="button" className="btn-primary" onClick={() => onBookQuote(quoteTier)}>
                Book This Quote
              </button>
            </div>
          </div>
        </section>

        <section className="panel">
          <span className="eyebrow">Concierge Desk</span>
          <h3>Log Guest Request / Ticket</h3>
          <form className="modal-body ticket-form" onSubmit={handleSubmitTicket}>
            <div className="form-grid">
              <div className="form-field">
                <label>Guest Name</label>
                <input
                  type="text"
                  placeholder="e.g., Ali Khan"
                  value={ticketGuest}
                  onChange={(e) => setTicketGuest(e.target.value)}
                  required
                />
              </div>
              <div className="form-field">
                <label>Room #</label>
                <input
                  type="text"
                  placeholder="e.g., 201"
                  value={ticketRoom}
                  onChange={(e) => setTicketRoom(e.target.value)}
                />
              </div>
            </div>
            <div className="form-field">
              <label>Category</label>
              <select value={ticketCategory} onChange={(e) => setTicketCategory(e.target.value)}>
                <option value="Housekeeping">Housekeeping</option>
                <option value="Room Service">Room Service</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Concierge">Concierge &amp; Airport Pickup</option>
              </select>
            </div>
            <div className="form-field">
              <label>Request Details</label>
              <input
                type="text"
                placeholder="Describe the guest request..."
                value={ticketMessage}
                onChange={(e) => setTicketMessage(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? "Submitting..." : "Create Service Ticket"}
            </button>
          </form>

          <h4 className="section-subtitle">Recent Service Tickets</h4>
          {tickets.length ? (
            <div className="history-cards">
              {tickets.map((t) => (
                <div key={t.ticketId} className="history-card">
                  <div className="history-top">
                    <div>
                      <span className="mono">{t.ticketId}</span>
                      <strong>
                        {t.guestName} · Room {t.roomNumber}
                      </strong>
                    </div>
                    <span className={`pill ${t.status === "OPEN" ? "pill-amber" : "pill-green"}`}>
                      {t.status}
                    </span>
                  </div>
                  <div className="history-bottom">
                    <span>
                      <strong>{t.category}:</strong> {t.message}
                    </span>
                    <button
                      type="button"
                      className="btn-ghost"
                      onClick={() => onToggleTicket(t.ticketId)}
                    >
                      {t.status === "OPEN" ? "Mark Resolved" : "Reopen"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">No service tickets yet.</div>
          )}
        </section>
      </div>

      <section className="panel">
        <span className="eyebrow">Rate Card</span>
        <h3>Room Tiers &amp; Amenities</h3>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Room Tier</th>
                <th>Nightly Rate</th>
                <th>Inventory</th>
                <th>Included Amenities</th>
              </tr>
            </thead>
            <tbody>
              {summaries.map((s) => (
                <tr key={s.roomType}>
                  <td>
                    <strong>{s.roomType}</strong>
                  </td>
                  <td>{formatPKR(s.price)}</td>
                  <td>{s.totalRooms} rooms</td>
                  <td>{s.amenities.join(", ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
