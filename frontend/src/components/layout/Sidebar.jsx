import React from "react";
import { HotelBrandIcon } from "../ui/Icons";

export default function Sidebar({ navItems, activeTab, onSelectTab, stats }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-logo">
          <HotelBrandIcon size={22} />
        </div>
        <div>
          <h1>Grand Horizon</h1>
          <span>Hotel Operations</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${active ? "active" : ""}`}
              onClick={() => onSelectTab(item.id)}
            >
              <Icon />
              <span>{item.label}</span>
              {item.id === "support" && stats.openTickets > 0 && (
                <span className="nav-badge">{stats.openTickets}</span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="occupancy-widget">
          <div className="occupancy-row">
            <span className="live-indicator">
              <i className="pulse-dot" /> Live Occupancy
            </span>
            <strong>{stats.occupancyRate}%</strong>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${stats.occupancyRate}%` }} />
          </div>
          <small>
            {stats.availableRooms} ready · {stats.occupiedRooms} occupied
            {stats.maintenanceRooms > 0 ? ` · ${stats.maintenanceRooms} maint.` : ""}
          </small>
        </div>
      </div>
    </aside>
  );
}
