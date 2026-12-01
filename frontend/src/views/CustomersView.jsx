import React, { useEffect, useMemo, useState } from "react";
import { formatPKR } from "../services/api";
import { PlusIcon, SearchIcon } from "../components/ui/Icons";

export default function CustomersView({
  customers,
  selectedCustomerId,
  onSelectCustomer,
  onOpenAddGuest,
  onBookAgain,
  onUpdateCustomer,
  onOpenInvoice,
}) {
  const [search, setSearch] = useState("");
  const [editingName, setEditingName] = useState("");
  const [editingPhone, setEditingPhone] = useState("");
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) => c.name.toLowerCase().includes(q) || c.contactDetails.toLowerCase().includes(q)
    );
  }, [customers, search]);

  const selectedCustomer = useMemo(() => {
    if (!filtered.length) return null;
    return filtered.find((c) => c.id === selectedCustomerId) || filtered[0];
  }, [filtered, selectedCustomerId]);

  useEffect(() => {
    if (selectedCustomer) {
      setEditingName(selectedCustomer.name);
      setEditingPhone(selectedCustomer.contactDetails);
    }
  }, [selectedCustomer]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedCustomer) return;
    setSaving(true);
    try {
      await onUpdateCustomer(selectedCustomer.id, {
        name: editingName,
        contactDetails: editingPhone,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="customers-layout">
      <section className="panel customer-list-panel">
        <div className="panel-header">
          <div>
            <h3>Guest Directory</h3>
            <p>{customers.length} guests saved</p>
          </div>
          <button type="button" className="btn-secondary" onClick={onOpenAddGuest}>
            <PlusIcon /> Register
          </button>
        </div>
        <div className="search-box search-full">
          <SearchIcon />
          <input
            type="text"
            placeholder="Search guest name or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="customer-list">
          {filtered.length ? (
            filtered.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`customer-item ${selectedCustomer?.id === c.id ? "active" : ""}`}
                onClick={() => onSelectCustomer(c.id)}
              >
                <div>
                  <strong>{c.name}</strong>
                  <span>{c.contactDetails}</span>
                </div>
                <div className="customer-item-meta">
                  <strong>{formatPKR(c.totalSpent)}</strong>
                  <small>{c.bookingCount} bookings</small>
                </div>
              </button>
            ))
          ) : (
            <div className="empty-state">No guests recorded yet.</div>
          )}
        </div>
      </section>

      <section className="panel customer-detail-panel">
        {selectedCustomer ? (
          <>
            <div className="customer-hero">
              <div>
                <span className="eyebrow">Guest Profile</span>
                <h3>{selectedCustomer.name}</h3>
                <p>Member since {selectedCustomer.createdAt.slice(0, 10)}</p>
              </div>
              <div className="customer-hero-right">
                <div className="hero-spend">
                  <span>Total Spent</span>
                  <strong>{formatPKR(selectedCustomer.totalSpent)}</strong>
                </div>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => onBookAgain(selectedCustomer)}
                >
                  <PlusIcon /> Book Again
                </button>
              </div>
            </div>

            <form className="contact-update-form" onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-field">
                  <label>Guest Name</label>
                  <input
                    type="text"
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-field">
                  <label>Contact Number (11 digits starting with 03)</label>
                  <div className="inline-input-row">
                    <input
                      type="text"
                      maxLength={11}
                      value={editingPhone}
                      onChange={(e) => setEditingPhone(e.target.value)}
                      placeholder="03123456789"
                      required
                    />
                    <button type="submit" className="btn-primary" disabled={saving}>
                      {saving ? "Saving..." : "Save Profile"}
                    </button>
                  </div>
                </div>
              </div>
            </form>

            <h4 className="section-subtitle">Booking History</h4>
            <div className="history-cards">
              {selectedCustomer.bookings.length ? (
                selectedCustomer.bookings.map((b) => (
                  <article key={b.reservationId} className="history-card">
                    <div className="history-top">
                      <div>
                        <span className="mono">{b.reservationId}</span>
                        <strong>
                          Room {b.roomNumber} · {b.roomType}
                        </strong>
                      </div>
                      <span className={`status-badge status-${b.status.toLowerCase()}`}>
                        {b.status}
                      </span>
                    </div>
                    <div className="history-bottom">
                      <span>
                        {b.startDate} → {b.endDate} ({b.nights}{" "}
                        {b.nights === 1 ? "night" : "nights"})
                      </span>
                      <div className="history-actions">
                        <strong>{formatPKR(b.totalAmount)}</strong>
                        <button
                          type="button"
                          className="btn-ghost"
                          onClick={() => onOpenInvoice(b.reservationId)}
                        >
                          Invoice
                        </button>
                      </div>
                    </div>
                  </article>
                ))
              ) : (
                <div className="empty-state">
                  No reservations yet for this guest. Click <strong>Book Again</strong> to create one.
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="empty-state">
            Select a guest from the left or click <strong>Register</strong> to add a guest.
          </div>
        )}
      </section>
    </div>
  );
}
