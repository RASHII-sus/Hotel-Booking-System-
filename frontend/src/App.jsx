import React, { useCallback, useEffect, useState } from "react";
import Footer from "./components/layout/Footer";
import Sidebar from "./components/layout/Sidebar";
import Topbar from "./components/layout/Topbar";
import AddGuestModal from "./components/modals/AddGuestModal";
import AddRoomModal from "./components/modals/AddRoomModal";
import BookingModal from "./components/modals/BookingModal";
import EditDatesModal from "./components/modals/EditDatesModal";
import InvoiceModal from "./components/modals/InvoiceModal";
import {
  BedIcon,
  CalendarIcon,
  DashboardIcon,
  SupportIcon,
  UsersIcon,
} from "./components/ui/Icons";
import { Toast } from "./components/ui/Toast";
import { api } from "./services/api";
import CustomersView from "./views/CustomersView";
import DashboardView from "./views/DashboardView";
import ReservationsView from "./views/ReservationsView";
import RoomsView from "./views/RoomsView";
import SupportView from "./views/SupportView";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: DashboardIcon },
  { id: "rooms", label: "Rooms & Suites", icon: BedIcon },
  { id: "reservations", label: "Reservations", icon: CalendarIcon },
  { id: "customers", label: "Guests & History", icon: UsersIcon },
  { id: "support", label: "Support Desk", icon: SupportIcon },
];

const DEFAULT_STATS = {
  totalRooms: 0,
  availableRooms: 0,
  occupiedRooms: 0,
  maintenanceRooms: 0,
  occupancyRate: 0,
  activeReservations: 0,
  checkedInGuests: 0,
  totalReservations: 0,
  totalRevenue: 0,
  totalCustomers: 0,
  openTickets: 0,
};

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [dashboard, setDashboard] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [summaries, setSummaries] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);

  // Modal state
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingInitialRoom, setBookingInitialRoom] = useState(null);
  const [bookingInitialGuest, setBookingInitialGuest] = useState(null);
  const [invoiceData, setInvoiceData] = useState(null);
  const [editingReservation, setEditingReservation] = useState(null);
  const [roomModalOpen, setRoomModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [guestModalOpen, setGuestModalOpen] = useState(false);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const loadAll = useCallback(async () => {
    try {
      const [dashRes, roomsRes, resRes, custRes, ticketRes] = await Promise.all([
        api.getDashboard(),
        api.getRooms(),
        api.getReservations(),
        api.getCustomers(),
        api.getTickets(),
      ]);
      setDashboard(dashRes);
      setRooms(roomsRes.rooms);
      setSummaries(roomsRes.summaries);
      setReservations(resRes.reservations);
      setCustomers(custRes.customers);
      setTickets(ticketRes.tickets);
    } catch (err) {
      showToast(err.message || "Failed to connect to backend server.", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openBooking = (room = null, guest = null) => {
    setBookingInitialRoom(room);
    setBookingInitialGuest(guest);
    setBookingOpen(true);
  };

  const handleCreateReservation = async (payload) => {
    const result = await api.createReservation(payload);
    setBookingOpen(false);
    setBookingInitialRoom(null);
    setBookingInitialGuest(null);
    await loadAll();
    setInvoiceData(result.invoice);
    showToast(`Reservation ${result.reservation.reservationId} confirmed!`);
  };

  const handleOpenInvoice = async (reservationId) => {
    try {
      const res = await api.getInvoice(reservationId);
      setInvoiceData(res.invoice);
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleSaveReservationEdit = async (reservationId, payload) => {
    await api.updateReservation(reservationId, payload);
    setEditingReservation(null);
    await loadAll();
    showToast(`Updated reservation ${reservationId}.`);
  };

  const handleStatusChange = async (reservationId, action) => {
    try {
      if (action === "checkin") {
        await api.checkinReservation(reservationId);
        showToast(`Guest checked in for ${reservationId}.`);
      } else if (action === "cancel") {
        await api.cancelReservation(reservationId);
        showToast(`Reservation ${reservationId} cancelled and room released.`);
      } else {
        await api.checkoutReservation(reservationId);
        showToast(`Guest checked out for ${reservationId}. Room is now available.`);
      }
      await loadAll();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleSaveRoom = async ({ isEdit, roomNumber, roomType, price, amenities, maintenance }) => {
    if (isEdit) {
      await api.updateRoom(roomNumber, { price, amenities, maintenance });
      showToast(`Updated Room ${roomNumber}.`);
    } else {
      await api.addRoom({ roomNumber, roomType, price, amenities });
      showToast(`Added Room ${roomNumber} (${roomType}).`);
    }
    setRoomModalOpen(false);
    setEditingRoom(null);
    await loadAll();
  };

  const handleCreateGuest = async (payload) => {
    const res = await api.createCustomer(payload);
    setGuestModalOpen(false);
    await loadAll();
    setSelectedCustomerId(res.customer.id);
    showToast(`Registered guest ${res.customer.name}.`);
  };

  const handleUpdateCustomer = async (customerId, payload) => {
    try {
      await api.updateCustomer(customerId, payload);
      await loadAll();
      showToast(`Updated profile for ${payload.name}.`);
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleCreateTicket = async (payload) => {
    try {
      await api.createTicket(payload);
      await loadAll();
      showToast("Service request logged to front desk.");
    } catch (err) {
      showToast(err.message, "error");
      throw err;
    }
  };

  const handleToggleTicket = async (ticketId) => {
    try {
      await api.toggleTicket(ticketId);
      await loadAll();
      showToast(`Updated ticket ${ticketId}.`);
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const stats = dashboard?.stats || DEFAULT_STATS;
  const pageTitle = NAV_ITEMS.find((n) => n.id === activeTab)?.label || "Dashboard";

  return (
    <>
      <div className="app-shell no-print">
        <Sidebar
          navItems={NAV_ITEMS}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          stats={stats}
        />

        <main className="main-content">
          <Topbar title={pageTitle} onNewBooking={() => openBooking()} />

          {loading ? (
            <div className="loading-state">Loading hotel operations...</div>
          ) : (
            <div key={activeTab} className="page-transition">
              {activeTab === "dashboard" && (
                <DashboardView
                  stats={stats}
                  summaries={summaries}
                  recentReservations={dashboard?.recentReservations || []}
                  onNavigate={setActiveTab}
                  onOpenBooking={openBooking}
                  onOpenInvoice={handleOpenInvoice}
                  onStatusChange={handleStatusChange}
                />
              )}

              {activeTab === "rooms" && (
                <RoomsView
                  rooms={rooms}
                  summaries={summaries}
                  reservations={reservations}
                  onOpenBooking={openBooking}
                  onOpenInvoice={handleOpenInvoice}
                  onAddRoom={() => {
                    setEditingRoom(null);
                    setRoomModalOpen(true);
                  }}
                  onEditRoom={(room) => {
                    setEditingRoom(room);
                    setRoomModalOpen(true);
                  }}
                />
              )}

              {activeTab === "reservations" && (
                <ReservationsView
                  reservations={reservations}
                  onOpenInvoice={handleOpenInvoice}
                  onModifyReservation={setEditingReservation}
                  onStatusChange={handleStatusChange}
                />
              )}

              {activeTab === "customers" && (
                <CustomersView
                  customers={customers}
                  selectedCustomerId={selectedCustomerId}
                  onSelectCustomer={setSelectedCustomerId}
                  onOpenAddGuest={() => setGuestModalOpen(true)}
                  onBookAgain={(guest) => openBooking(null, guest)}
                  onUpdateCustomer={handleUpdateCustomer}
                  onOpenInvoice={handleOpenInvoice}
                />
              )}

              {activeTab === "support" && (
                <SupportView
                  summaries={summaries}
                  tickets={tickets}
                  onBookQuote={(tier) => openBooking({ roomType: tier })}
                  onCreateTicket={handleCreateTicket}
                  onToggleTicket={handleToggleTicket}
                />
              )}
            </div>
          )}

          <Footer />
        </main>
      </div>

      <Toast toast={toast} />

      {bookingOpen && (
        <BookingModal
          rooms={rooms}
          summaries={summaries}
          initialRoom={bookingInitialRoom}
          initialGuest={bookingInitialGuest}
          onClose={() => {
            setBookingOpen(false);
            setBookingInitialRoom(null);
            setBookingInitialGuest(null);
          }}
          onSubmit={handleCreateReservation}
        />
      )}

      {invoiceData && (
        <InvoiceModal invoice={invoiceData} onClose={() => setInvoiceData(null)} />
      )}

      {editingReservation && (
        <EditDatesModal
          reservation={editingReservation}
          rooms={rooms}
          onClose={() => setEditingReservation(null)}
          onSave={handleSaveReservationEdit}
        />
      )}

      {roomModalOpen && (
        <AddRoomModal
          existingRoom={editingRoom}
          onClose={() => {
            setRoomModalOpen(false);
            setEditingRoom(null);
          }}
          onSave={handleSaveRoom}
        />
      )}

      {guestModalOpen && (
        <AddGuestModal
          onClose={() => setGuestModalOpen(false)}
          onSave={handleCreateGuest}
        />
      )}
    </>
  );
}
