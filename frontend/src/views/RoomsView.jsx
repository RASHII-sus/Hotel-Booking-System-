import React, { useMemo, useState } from "react";
import { formatPKR } from "../services/api";
import { GridIcon, LayersIcon, PlusIcon, SearchIcon, WrenchIcon } from "../components/ui/Icons";
import TiltCard from "../components/ui/TiltCard";

export default function RoomsView({
  rooms,
  summaries,
  reservations,
  onOpenBooking,
  onOpenInvoice,
  onAddRoom,
  onEditRoom,
}) {
  const [roomTypeFilter, setRoomTypeFilter] = useState("All");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [roomSearch, setRoomSearch] = useState("");
  const [viewMode, setViewMode] = useState("grid");

  const filteredRooms = useMemo(() => {
    const q = roomSearch.trim().toLowerCase();
    return rooms.filter((r) => {
      if (roomTypeFilter !== "All" && r.roomType !== roomTypeFilter) return false;
      if (availableOnly && !r.isAvailable) return false;
      if (!q) return true;
      return (
        r.roomNumber.toLowerCase().includes(q) ||
        r.roomType.toLowerCase().includes(q) ||
        r.amenities.some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [rooms, roomTypeFilter, availableOnly, roomSearch]);

  const roomsByFloor = useMemo(() => {
    const groups = new Map();
    for (const r of filteredRooms) {
      const floor = r.roomNumber.length >= 3 ? `Floor ${r.roomNumber[0]}` : "Main Floor";
      if (!groups.has(floor)) groups.set(floor, []);
      groups.get(floor).push(r);
    }
    return Array.from(groups.entries());
  }, [filteredRooms]);

  const activeReservationByRoom = useMemo(() => {
    const map = new Map();
    for (const r of reservations) {
      if (r.status === "CONFIRMED" || r.status === "CHECKED_IN") {
        map.set(r.roomNumber, r);
      }
    }
    return map;
  }, [reservations]);

  return (
    <div className="page-stack">
      <section className="toolbar">
        <div className="chip-row">
          {["All", ...summaries.map((s) => s.roomType)].map((type) => (
            <button
              key={type}
              type="button"
              className={`chip ${roomTypeFilter === type ? "active" : ""}`}
              onClick={() => setRoomTypeFilter(type)}
            >
              {type}
            </button>
          ))}
        </div>

        <div className="toolbar-right">
          <div className="segmented">
            <button
              type="button"
              className={viewMode === "grid" ? "active" : ""}
              onClick={() => setViewMode("grid")}
            >
              <GridIcon /> Cards
            </button>
            <button
              type="button"
              className={viewMode === "floor" ? "active" : ""}
              onClick={() => setViewMode("floor")}
            >
              <LayersIcon /> Floor Map
            </button>
          </div>

          <label className="toggle-label">
            <input
              type="checkbox"
              checked={availableOnly}
              onChange={(e) => setAvailableOnly(e.target.checked)}
            />
            <span>Available only</span>
          </label>
          <div className="search-box">
            <SearchIcon />
            <input
              type="text"
              placeholder="Search room # or amenity..."
              value={roomSearch}
              onChange={(e) => setRoomSearch(e.target.value)}
            />
          </div>
          <button type="button" className="btn-secondary" onClick={onAddRoom}>
            <PlusIcon /> Add Room
          </button>
        </div>
      </section>

      {viewMode === "grid" ? (
        <section className="rooms-grid">
          {filteredRooms.map((room, idx) => (
            <TiltCard
              key={room.roomNumber}
              className={`room-card ${room.isAvailable ? "" : "occupied"}`}
              style={{ animationDelay: `${Math.min(idx, 10) * 35}ms` }}
            >
              <div className="room-card-top">
                <div>
                  <span className="room-number">Room {room.roomNumber}</span>
                  <h4>{room.roomType}</h4>
                </div>
                <span
                  className={`pill ${
                    room.maintenance
                      ? "pill-slate"
                      : room.isAvailable
                      ? "pill-green"
                      : "pill-amber"
                  }`}
                >
                  {room.maintenance ? "Maintenance" : room.isAvailable ? "Available" : "Occupied"}
                </span>
              </div>

              <div className="room-price">
                <strong>{formatPKR(room.price)}</strong>
                <span> / night</span>
              </div>

              <div className="amenities-list">
                {room.amenities.map((am) => (
                  <span key={am} className="tag">
                    {am}
                  </span>
                ))}
              </div>

              <div className="room-card-actions">
                <button
                  type="button"
                  className={room.isAvailable ? "btn-primary btn-full" : "btn-secondary btn-full"}
                  disabled={!room.isAvailable}
                  onClick={() => onOpenBooking(room)}
                >
                  {room.maintenance
                    ? "In Maintenance"
                    : room.isAvailable
                    ? `Reserve ${room.roomNumber}`
                    : "Occupied"}
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  title="Edit price, amenities, or maintenance"
                  onClick={() => onEditRoom(room)}
                >
                  <WrenchIcon />
                </button>
              </div>
            </TiltCard>
          ))}
        </section>
      ) : (
        <section className="floor-stack">
          {roomsByFloor.map(([floorLabel, floorRooms]) => (
            <div key={floorLabel} className="panel floor-panel">
              <div className="panel-header">
                <div>
                  <h3>{floorLabel}</h3>
                  <p>Click an available room to book, or an occupied room to view its invoice</p>
                </div>
              </div>
              <div className="floor-map-grid">
                {floorRooms.map((room) => {
                  const activeRes = activeReservationByRoom.get(room.roomNumber);
                  return (
                    <button
                      key={room.roomNumber}
                      type="button"
                      className={`floor-tile ${
                        room.maintenance ? "tile-maint" : room.isAvailable ? "tile-free" : "tile-busy"
                      }`}
                      onClick={() => {
                        if (room.isAvailable) {
                          onOpenBooking(room);
                        } else if (activeRes) {
                          onOpenInvoice(activeRes.reservationId);
                        } else {
                          onEditRoom(room);
                        }
                      }}
                    >
                      <span className="tile-num">{room.roomNumber}</span>
                      <strong>{room.roomType}</strong>
                      <small>
                        {room.maintenance
                          ? "Maintenance"
                          : room.isAvailable
                          ? formatPKR(room.price)
                          : activeRes
                          ? activeRes.customerName
                          : "Occupied"}
                      </small>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </section>
      )}

      {filteredRooms.length === 0 && (
        <div className="panel empty-state">No rooms match your current filters.</div>
      )}
    </div>
  );
}
