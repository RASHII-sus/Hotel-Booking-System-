import React, { useState } from "react";
import { CloseIcon } from "../ui/Icons";

const TIERS = ["Standard", "Deluxe", "Premium", "Executive Suite", "Luxury Suite"];

export default function AddRoomModal({ existingRoom, onClose, onSave }) {
  const isEdit = Boolean(existingRoom);
  const [roomNumber, setRoomNumber] = useState(existingRoom?.roomNumber || "");
  const [roomType, setRoomType] = useState(existingRoom?.roomType || "Deluxe");
  const [price, setPrice] = useState(existingRoom?.price ? String(existingRoom.price) : "1200");
  const [amenities, setAmenities] = useState(
    existingRoom?.amenities ? existingRoom.amenities.join(", ") : "TV, WiFi, AC"
  );
  const [maintenance, setMaintenance] = useState(Boolean(existingRoom?.maintenance));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const parsedPrice = Number(price);
    if (!parsedPrice || parsedPrice <= 0) {
      setError("Price must be a positive number.");
      return;
    }
    setSaving(true);
    try {
      await onSave({
        isEdit,
        roomNumber: roomNumber.trim(),
        roomType,
        price: parsedPrice,
        amenities,
        maintenance,
      });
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
            <span className="eyebrow">{isEdit ? `Room ${existingRoom.roomNumber}` : "Inventory"}</span>
            <h2>{isEdit ? "Update Room Settings" : "Add New Room"}</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          {error && <div className="alert-error">{error}</div>}

          <div className="form-grid">
            <div className="form-field">
              <label>Room Number</label>
              <input
                type="text"
                placeholder="e.g., 207"
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                disabled={isEdit}
                required
              />
            </div>

            <div className="form-field">
              <label>Room Tier</label>
              <select
                value={roomType}
                onChange={(e) => setRoomType(e.target.value)}
                disabled={isEdit}
              >
                {TIERS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-field">
            <label>Nightly Rate (PKR)</label>
            <input
              type="number"
              min="1"
              step="50"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label>Amenities (comma separated)</label>
            <input
              type="text"
              placeholder="TV, WiFi, AC, Balcony"
              value={amenities}
              onChange={(e) => setAmenities(e.target.value)}
            />
          </div>

          {isEdit && (
            <label className="toggle-card">
              <input
                type="checkbox"
                checked={maintenance}
                onChange={(e) => setMaintenance(e.target.checked)}
              />
              <div>
                <strong>Maintenance Hold</strong>
                <small>Temporarily take this room out of booking inventory</small>
              </div>
            </label>
          )}

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? "Saving..." : isEdit ? "Save Room Changes" : "Add Room"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
