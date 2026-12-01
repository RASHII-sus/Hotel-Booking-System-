import React, { useState } from "react";
import { CloseIcon } from "../ui/Icons";

export default function AddGuestModal({ onClose, onSave }) {
  const [name, setName] = useState("");
  const [contactDetails, setContactDetails] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!/^[A-Za-z ]+$/.test(name.trim())) {
      setError("Name must contain only letters and spaces.");
      return;
    }
    if (!/^03\d{9}$/.test(contactDetails.trim())) {
      setError("Mobile number must be 11 digits starting with 03.");
      return;
    }
    setSaving(true);
    try {
      await onSave({ name: name.trim(), contactDetails: contactDetails.trim() });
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
            <span className="eyebrow">Guest Directory</span>
            <h2>Register New Guest</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          {error && <div className="alert-error">{error}</div>}
          <div className="form-field">
            <label>Guest Full Name</label>
            <input
              type="text"
              placeholder="e.g., Ayesha Siddiqui"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="form-field">
            <label>Mobile Number</label>
            <input
              type="text"
              maxLength={11}
              placeholder="03123456789"
              value={contactDetails}
              onChange={(e) => setContactDetails(e.target.value)}
              required
            />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? "Registering..." : "Save Guest"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
