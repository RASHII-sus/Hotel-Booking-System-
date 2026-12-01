import React from "react";
import { PlusIcon } from "../ui/Icons";

export default function Topbar({ title, onNewBooking }) {
  return (
    <header className="topbar">
      <div>
        <span className="eyebrow">Hospitality Management</span>
        <h2>{title}</h2>
      </div>
      <div className="topbar-actions">
        <button type="button" className="btn-primary btn-shine" onClick={onNewBooking}>
          <PlusIcon />
          <span>New Reservation</span>
        </button>
      </div>
    </header>
  );
}
