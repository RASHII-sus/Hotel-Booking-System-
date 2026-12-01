import React, { useMemo, useState } from "react";
import { formatPKR } from "../../services/api";
import { addDaysISO, calcNights, todayISO } from "../../utils/date";
import { CloseIcon } from "../ui/Icons";

export default function BookingModal({
  rooms,
  summaries,
  initialRoom,
  initialGuest,
  onClose,
  onSubmit,
}) {
  const today = todayISO();
  const availableRooms = useMemo(() => rooms.filter((r) => r.isAvailable), [rooms]);
  const defaultType =
    initialRoom?.roomType || summaries.find((s) => s.availableRooms > 0)?.roomType || "Standard";

  const [customerName, setCustomerName] = useState(initialGuest?.name || "");
  const [contactDetails, setContactDetails] = useState(initialGuest?.contactDetails || "");
  const [roomType, setRoomType] = useState(defaultType);
  const [roomNumber, setRoomNumber] = useState(initialRoom?.roomNumber || "");
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(addDaysISO(today, 1));
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const matchingRooms = useMemo(
    () => availableRooms.filter((r) => r.roomType === roomType),
    [availableRooms, roomType]
  );

  const selectedRoomObj = useMemo(() => {
    const num = roomNumber || matchingRooms[0]?.roomNumber;
    return rooms.find((r) => r.roomNumber === num);
  }, [rooms, roomNumber, matchingRooms]);

  const selectedSummary = useMemo(
    () => summaries.find((s) => s.roomType === roomType),
    [summaries, roomType]
  );

  const nights = useMemo(() => calcNights(startDate, endDate), [startDate, endDate]);
  const nightlyPrice = selectedRoomObj?.price || selectedSummary?.price || 0;
  const estimatedTotal = nights * nightlyPrice;

  const handleRoomTypeChange = (nextType) => {
    setRoomType(nextType);
    const firstMatch = availableRooms.find((r) => r.roomType === nextType);
    setRoomNumber(firstMatch ? firstMatch.roomNumber : "");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!/^[A-Za-z ]+$/.test(customerName.trim())) {
      setError("Customer name must contain only letters and spaces.");
      return;
    }
    if (!/^03\d{9}$/.test(contactDetails.trim())) {
      setError("Contact number must be 11 digits starting with '03' (e.g., 03123456789).");
      return;
    }
    if (endDate < startDate) {
      setError("Check-out date cannot be before check-in date.");
      return;
    }
    if (matchingRooms.length === 0) {
      setError(`No rooms available in ${roomType}. Please select another tier.`);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        customerName: customerName.trim(),
        contactDetails: contactDetails.trim(),
        roomType,
        roomNumber: roomNumber || matchingRooms[0]?.roomNumber,
        startDate,
        endDate,
      });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop no-print" onClick={onClose}>
      <div className="modal-card modal-3d-enter" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="eyebrow">New Booking</span>
            <h2>Create Room Reservation</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          {error && <div className="alert-error">{error}</div>}

          <div className="form-grid">
            <div className="form-field">
              <label>Guest Full Name</label>
              <input
                type="text"
                placeholder="e.g., Ali Raza"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
              />
              <small>Letters and spaces only</small>
            </div>

            <div className="form-field">
              <label>Mobile Number</label>
              <input
                type="text"
                placeholder="03123456789"
                maxLength={11}
                value={contactDetails}
                onChange={(e) => setContactDetails(e.target.value)}
                required
              />
              <small>11 digits starting with 03</small>
            </div>
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label>Room Tier</label>
              <select value={roomType} onChange={(e) => handleRoomTypeChange(e.target.value)}>
                {summaries.map((s) => (
                  <option key={s.roomType} value={s.roomType}>
                    {s.roomType} — {formatPKR(s.price)}/night ({s.availableRooms} free)
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label>Assign Specific Room</label>
              <select
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                disabled={matchingRooms.length === 0}
              >
                {matchingRooms.length === 0 ? (
                  <option value="">No rooms available</option>
                ) : (
                  matchingRooms.map((r) => (
                    <option key={r.roomNumber} value={r.roomNumber}>
                      Room {r.roomNumber} — {formatPKR(r.price)}/night
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label>Check-In Date</label>
              <input
                type="date"
                min={today}
                value={startDate}
                onChange={(e) => {
                  const nextStart = e.target.value;
                  setStartDate(nextStart);
                  if (endDate < nextStart) setEndDate(nextStart);
                }}
                required
              />
            </div>

            <div className="form-field">
              <label>Check-Out Date</label>
              <input
                type="date"
                min={startDate || today}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="booking-summary-box">
            <div>
              <span className="summary-label">Stay Duration</span>
              <strong>
                {nights} {nights === 1 ? "Night" : "Nights"}
              </strong>
            </div>
            <div>
              <span className="summary-label">Nightly Rate</span>
              <strong>{formatPKR(nightlyPrice)}</strong>
            </div>
            <div className="summary-total">
              <span className="summary-label">Estimated Total</span>
              <strong>{formatPKR(estimatedTotal)}</strong>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary btn-shine" disabled={submitting || matchingRooms.length === 0}>
              {submitting ? "Confirming..." : "Confirm & Generate Invoice"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
