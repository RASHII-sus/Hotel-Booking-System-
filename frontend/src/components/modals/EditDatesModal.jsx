import React, { useMemo, useState } from "react";
import { formatPKR } from "../../services/api";
import { calcNights } from "../../utils/date";
import { CloseIcon } from "../ui/Icons";

export default function EditDatesModal({ reservation, rooms, onClose, onSave }) {
  const [startDate, setStartDate] = useState(reservation.startDate);
  const [endDate, setEndDate] = useState(reservation.endDate);
  const [roomNumber, setRoomNumber] = useState(reservation.roomNumber);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const selectableRooms = useMemo(() => {
    return rooms.filter((r) => r.roomNumber === reservation.roomNumber || r.isAvailable);
  }, [rooms, reservation.roomNumber]);

  const selectedRoom = useMemo(
    () => selectableRooms.find((r) => r.roomNumber === roomNumber) || { price: reservation.roomPrice },
    [selectableRooms, roomNumber, reservation.roomPrice]
  );

  const nights = useMemo(() => calcNights(startDate, endDate), [startDate, endDate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (endDate < startDate) {
      setError("Check-out date cannot be before check-in date.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onSave(reservation.reservationId, { startDate, endDate, roomNumber });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop no-print" onClick={onClose}>
      <div className="modal-card modal-compact modal-3d-enter" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="eyebrow">{reservation.reservationId}</span>
            <h2>Modify Stay &amp; Room</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          {error && <div className="alert-error">{error}</div>}
          <p className="muted-copy">
            Guest <strong>{reservation.customerName}</strong> ({reservation.contactDetails})
          </p>

          <div className="form-field">
            <label>Assigned Room (Keep or Upgrade/Switch)</label>
            <select value={roomNumber} onChange={(e) => setRoomNumber(e.target.value)}>
              {selectableRooms.map((r) => (
                <option key={r.roomNumber} value={r.roomNumber}>
                  Room {r.roomNumber} · {r.roomType} — {formatPKR(r.price)}/night
                  {r.roomNumber === reservation.roomNumber ? " (Current)" : " (Available)"}
                </option>
              ))}
            </select>
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label>Check-In Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>
            <div className="form-field">
              <label>Check-Out Date</label>
              <input
                type="date"
                min={startDate}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="booking-summary-box">
            <div>
              <span className="summary-label">New Duration</span>
              <strong>
                {nights} {nights === 1 ? "Night" : "Nights"}
              </strong>
            </div>
            <div className="summary-total">
              <span className="summary-label">Updated Total</span>
              <strong>{formatPKR(nights * selectedRoom.price)}</strong>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
