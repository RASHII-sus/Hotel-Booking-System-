import React, { useMemo } from "react";
import { formatPKR } from "../services/api";
import { ReceiptIcon } from "../components/ui/Icons";
import TiltCard from "../components/ui/TiltCard";

export default function DashboardView({
  stats,
  summaries,
  recentReservations,
  onNavigate,
  onOpenBooking,
  onOpenInvoice,
  onStatusChange,
}) {
  const maxTierRevenue = useMemo(() => {
    const vals = summaries.map((s) => s.revenue || 0);
    return Math.max(...vals, 1);
  }, [summaries]);

  const donutRadius = 46;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const occupiedOffset = donutCircumference * (1 - stats.occupancyRate / 100);

  return (
    <div className="page-stack">
      <section className="kpi-grid">
        <TiltCard className="kpi-card stagger-1">
          <span>Available Rooms</span>
          <strong>
            {stats.availableRooms} <small>/ {stats.totalRooms}</small>
          </strong>
          <p>
            {stats.occupiedRooms} occupied · {stats.maintenanceRooms} maintenance
          </p>
        </TiltCard>
        <TiltCard className="kpi-card stagger-2">
          <span>Active Stays</span>
          <strong>{stats.activeReservations}</strong>
          <p>{stats.checkedInGuests} physically checked in</p>
        </TiltCard>
        <TiltCard className="kpi-card stagger-3">
          <span>Total Revenue</span>
          <strong>{formatPKR(stats.totalRevenue)}</strong>
          <p>Confirmed &amp; completed bookings</p>
        </TiltCard>
        <TiltCard className="kpi-card stagger-4">
          <span>Registered Guests</span>
          <strong>{stats.totalCustomers}</strong>
          <p>{stats.openTickets} open concierge tickets</p>
        </TiltCard>
      </section>

      <section className="analytics-grid">
        <div className="panel analytics-card">
          <div className="panel-header">
            <div>
              <h3>Occupancy Snapshot</h3>
              <p>Real-time room readiness across all floors</p>
            </div>
          </div>
          <div className="donut-wrap">
            <svg viewBox="0 0 120 120" className="donut-svg">
              <circle className="donut-track" cx="60" cy="60" r={donutRadius} />
              <circle
                className="donut-progress"
                cx="60"
                cy="60"
                r={donutRadius}
                strokeDasharray={donutCircumference}
                strokeDashoffset={occupiedOffset}
              />
            </svg>
            <div className="donut-center">
              <strong>{stats.occupancyRate}%</strong>
              <span>Occupied</span>
            </div>
            <div className="donut-legend">
              <div>
                <i className="dot dot-green" /> Available: <strong>{stats.availableRooms}</strong>
              </div>
              <div>
                <i className="dot dot-gold" /> Occupied: <strong>{stats.occupiedRooms}</strong>
              </div>
              <div>
                <i className="dot dot-slate" /> Maintenance: <strong>{stats.maintenanceRooms}</strong>
              </div>
            </div>
          </div>
        </div>

        <div className="panel analytics-card">
          <div className="panel-header">
            <div>
              <h3>Revenue by Room Tier</h3>
              <p>Cumulative non-cancelled bookings in PKR</p>
            </div>
          </div>
          <div className="bar-chart">
            {summaries.map((s) => {
              const widthPct = Math.round(((s.revenue || 0) / maxTierRevenue) * 100);
              return (
                <div key={s.roomType} className="bar-row">
                  <div className="bar-meta">
                    <span>{s.roomType}</span>
                    <strong>{formatPKR(s.revenue || 0)}</strong>
                  </div>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{ width: `${s.revenue > 0 ? Math.max(widthPct, 6) : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h3>Room Tiers &amp; Live Availability</h3>
            <p>Interactive 3D cards — select any category to start a booking</p>
          </div>
          <button type="button" className="btn-link" onClick={() => onNavigate("rooms")}>
            View all {stats.totalRooms} rooms →
          </button>
        </div>

        <div className="tier-grid">
          {summaries.map((tier, idx) => {
            const pct = tier.totalRooms
              ? Math.round((tier.availableRooms / tier.totalRooms) * 100)
              : 0;
            return (
              <TiltCard
                key={tier.roomType}
                className="tier-card"
                style={{ animationDelay: `${idx * 55}ms` }}
              >
                <div className="tier-top">
                  <div>
                    <h4>{tier.roomType}</h4>
                    <span className="tier-price">{formatPKR(tier.price)} / night</span>
                  </div>
                  <span className={`pill ${tier.availableRooms > 0 ? "pill-green" : "pill-red"}`}>
                    {tier.availableRooms}/{tier.totalRooms} free
                  </span>
                </div>

                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${pct}%` }} />
                </div>

                <div className="amenities-list">
                  {tier.amenities.slice(0, 4).map((am) => (
                    <span key={am} className="tag">
                      {am}
                    </span>
                  ))}
                  {tier.amenities.length > 4 && (
                    <span className="tag">+{tier.amenities.length - 4} more</span>
                  )}
                </div>

                <button
                  type="button"
                  className="btn-secondary btn-full"
                  disabled={tier.availableRooms === 0}
                  onClick={() => onOpenBooking({ roomType: tier.roomType })}
                >
                  {tier.availableRooms > 0 ? `Book ${tier.roomType}` : "Sold Out"}
                </button>
              </TiltCard>
            );
          })}
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h3>Recent Reservations</h3>
            <p>Latest front-desk activity with instant status &amp; invoice controls</p>
          </div>
          <button type="button" className="btn-link" onClick={() => onNavigate("reservations")}>
            Manage all →
          </button>
        </div>

        {recentReservations?.length ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Ref ID</th>
                  <th>Guest</th>
                  <th>Room</th>
                  <th>Dates</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentReservations.map((r) => (
                  <tr key={r.reservationId}>
                    <td className="mono">{r.reservationId}</td>
                    <td>
                      <strong>{r.customerName}</strong>
                      <div className="sub-text">{r.contactDetails}</div>
                    </td>
                    <td>
                      Room {r.roomNumber} · {r.roomType}
                    </td>
                    <td>
                      {r.startDate} → {r.endDate}
                    </td>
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
                          <ReceiptIcon /> Invoice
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
                          <button
                            type="button"
                            className="btn-ghost"
                            onClick={() => onStatusChange(r.reservationId, "checkout")}
                          >
                            Check Out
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
          <div className="empty-state">
            No reservations yet. Click <strong>New Reservation</strong> to create your first booking.
          </div>
        )}
      </section>
    </div>
  );
}
