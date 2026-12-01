package src.hotelbooking;
// Hotel.java
import java.time.LocalDate;
import java.util.*;

public class Hotel {
    private List<Room> rooms;
    private List<Customer> customers;
    private List<Reservation> reservations;

    public Hotel() {
        rooms = new ArrayList<>();
        customers = new ArrayList<>();
        reservations = new ArrayList<>();
        initializeRooms();
    }

    private void initializeRooms() {
        // Standard Rooms (101-105)
        for (int i = 1; i <= 5; i++) {
            addRoom("Standard", "10" + i, 800,
                    Arrays.asList("TV", "WiFi", "AC"));
        }

        // Deluxe Rooms (201-206)
        for (int i = 1; i <= 6; i++) {
            addRoom("Deluxe", "20" + i, 1200,
                    Arrays.asList("TV", "WiFi", "AC", "Mini Fridge", "City View"));
        }

        // Premium Rooms (301-304)
        for (int i = 1; i <= 4; i++) {
            addRoom("Premium", "30" + i, 1800,
                    Arrays.asList("TV", "WiFi", "AC", "Mini Bar", "Balcony", "Ocean View"));
        }

        // Executive Suites (401-403)
        for (int i = 1; i <= 3; i++) {
            addRoom("Executive Suite", "40" + i, 2500,
                    Arrays.asList("TV", "WiFi", "AC", "Mini Bar", "Living Room", "Kitchenette", "City View"));
        }

        // Luxury Suites (501-502)
        for (int i = 1; i <= 2; i++) {
            addRoom("Luxury Suite", "50" + i, 3500,
                    Arrays.asList("TV", "WiFi", "AC", "Mini Bar", "Living Room", "Kitchenette", "Jacuzzi", "Ocean View"));
        }
    }

    public void addRoom(String roomType, String roomNumber, double price, List<String> amenities) {
        Room room = new Room(roomType, roomNumber, price, amenities);
        rooms.add(room);
    }

    public void displayRoomTypes() {
        Map<String, RoomSummary> summaryMap = new LinkedHashMap<>();

        for (Room room : rooms) {
            summaryMap.computeIfAbsent(room.getRoomType(), k -> new RoomSummary(room))
                    .incrementCount(room.isAvailable());
        }

        System.out.println("\nRoom Types and Availability:");
        System.out.println("====================================");
        summaryMap.values().forEach(System.out::println);
        System.out.println("====================================");
    }

    public void displayAvailableRooms() {
        System.out.println("\nAvailable Rooms:");
        System.out.println("====================================");
        rooms.stream()
                .filter(Room::isAvailable)
                .forEach(room -> System.out.println("\n" + room.getDetails()));
        System.out.println("====================================");
    }

    public void createReservation(String customerName, String contactDetails, String roomType,
                                  String startDateStr, String endDateStr) {
        Room availableRoom = findAvailableRoom(roomType);

        if (availableRoom != null) {
            try {
                LocalDate startDate = LocalDate.parse(startDateStr);
                LocalDate endDate = LocalDate.parse(endDateStr);

                Customer customer = findOrCreateCustomer(customerName, contactDetails);
                Reservation reservation = new Reservation(customer, availableRoom, startDate, endDate);

                reservations.add(reservation);
                availableRoom.updateAvailability(false);
                customer.addBooking(reservation.toString(), reservation.getTotalAmount());

                System.out.println("\nReservation successful!");
                customer.printInvoice(reservation.getTotalAmount());
            } catch (IllegalArgumentException e) {
                System.out.println("Error: " + e.getMessage());
            } catch (Exception e) {
                System.out.println("Error: Invalid date format. Please use YYYY-MM-DD format.");
            }
        } else {
            System.out.println("Error: No available rooms for the selected type.");
        }
    }

    private Room findAvailableRoom(String roomType) {
        return rooms.stream()
                .filter(room -> room.isAvailable() && room.getRoomType().equalsIgnoreCase(roomType))
                .findFirst()
                .orElse(null);
    }

    private Customer findOrCreateCustomer(String name, String contactDetails) {
        return customers.stream()
                .filter(c -> c.getName().equalsIgnoreCase(name))
                .findFirst()
                .orElseGet(() -> {
                    Customer newCustomer = new Customer(name, contactDetails);
                    customers.add(newCustomer);
                    return newCustomer;
                });
    }

    public void cancelReservation(String reservationId) {
        Reservation reservation = findReservationById(reservationId);
        if (reservation != null && !reservation.getStatus().equalsIgnoreCase("CANCELLED")) {
            reservation.setStatus("CANCELLED");
            reservation.getRoom().updateAvailability(true);
            System.out.println("Reservation cancelled successfully.");
        } else {
            System.out.println("Reservation not found or already cancelled.");
        }
    }

    public void updateReservation(String reservationId, String newStartDateStr, String newEndDateStr) {
        Reservation reservation = findReservationById(reservationId);
        if (reservation != null && !reservation.getStatus().equalsIgnoreCase("CANCELLED")) {
            try {
                LocalDate newStartDate = LocalDate.parse(newStartDateStr);
                LocalDate newEndDate = LocalDate.parse(newEndDateStr);

                reservation.setStartDate(newStartDate);
                reservation.setEndDate(newEndDate);
                reservation.calculateAmount();

                System.out.println("Reservation updated successfully.");
            } catch (IllegalArgumentException e) {
                System.out.println("Error: " + e.getMessage());
            } catch (Exception e) {
                System.out.println("Error: Invalid date format. Please use YYYY-MM-DD format.");
            }
        } else {
            System.out.println("Reservation not found or already cancelled.");
        }
    }

    private Reservation findReservationById(String reservationId) {
        return reservations.stream()
                .filter(r -> r.getReservationId().equals(reservationId))
                .findFirst()
                .orElse(null);
    }

    public void displayReservations() {
        if (reservations.isEmpty()) {
            System.out.println("\nNo reservations found.");
            return;
        }

        System.out.println("\nAll Reservations:");
        System.out.println("====================================");
        reservations.forEach(reservation -> System.out.println("\n" + reservation));
        System.out.println("====================================");
    }
}
