import java.util.*;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.time.temporal.ChronoUnit;

// Custom Base Exception for Hotel Errors
class HotelException extends Exception {
    public HotelException(String message) {
        super(message);
    }
}

// Custom Exception for Reservation Errors
class ReservationException extends HotelException {
    public ReservationException(String message) {
        super(message);
    }
}

// Custom Exception for Room Errors
class RoomException extends HotelException {
    public RoomException(String message) {
        super(message);
    }
}

// Room Class
class Room {
    private String roomType;
    private String roomNumber;
    private double price;
    private boolean isAvailable;
    private List<String> amenities;

    public Room(String roomType, String roomNumber, double price, List<String> amenities) throws RoomException {
        if (roomType == null || roomType.isEmpty()) {
            throw new RoomException("Room type cannot be empty.");
        }
        if (roomNumber == null || roomNumber.isEmpty()) {
            throw new RoomException("Room number cannot be empty.");
        }
        if (price <= 0) {
            throw new RoomException("Price must be positive.");
        }
        this.roomType = roomType;
        this.roomNumber = roomNumber;
        this.price = price;
        this.isAvailable = true;
        this.amenities = amenities != null ? new ArrayList<>(amenities) : new ArrayList<>();
    }

    // Getter and Setter Methods
    public String getRoomType() {
        return roomType;
    }

    public void setRoomType(String roomType) throws RoomException {
        if (roomType == null || roomType.isEmpty()) {
            throw new RoomException("Room type cannot be empty.");
        }
        this.roomType = roomType;
    }

    public String getRoomNumber() {
        return roomNumber;
    }

    public void setRoomNumber(String roomNumber) throws RoomException {
        if (roomNumber == null || roomNumber.isEmpty()) {
            throw new RoomException("Room number cannot be empty.");
        }
        this.roomNumber = roomNumber;
    }

    public double getPrice() {
        return price;
    }

    public void setPrice(double price) throws RoomException {
        if (price <= 0) {
            throw new RoomException("Price must be positive.");
        }
        this.price = price;
    }

    public boolean isAvailable() {
        return isAvailable;
    }

    public void updateAvailability(boolean status) {
        this.isAvailable = status;
    }

    public List<String> getAmenities() {
        return new ArrayList<>(amenities);
    }

    public void setAmenities(List<String> amenities) {
        this.amenities = amenities != null ? new ArrayList<>(amenities) : new ArrayList<>();
    }

    public String getDetails() {
        return String.format("Room %s: %s\nPrice: PKR %.2f per night\nAmenities: %s",
                roomNumber, roomType, price, String.join(", ", amenities));
    }
}

// Customer Class
class Customer {
    private String name;
    private String contactDetails;
    private List<String> bookingHistory;
    private double totalSpent;

    public Customer(String name, String contactDetails) throws IllegalArgumentException {
        if (name == null || name.trim().isEmpty()) {
            throw new IllegalArgumentException("Customer name cannot be empty.");
        }
        if (contactDetails == null || contactDetails.trim().isEmpty()) {
            throw new IllegalArgumentException("Contact details cannot be empty.");
        }
        this.name = name;
        this.contactDetails = contactDetails;
        this.bookingHistory = new ArrayList<>();
        this.totalSpent = 0;
    }

    // Getter and Setter Methods
    public String getName() {
        return name;
    }

    public void setName(String name) throws IllegalArgumentException {
        if (name == null || name.trim().isEmpty()) {
            throw new IllegalArgumentException("Customer name cannot be empty.");
        }
        this.name = name;
    }

    public String getContactDetails() {
        return contactDetails;
    }

    public void setContactDetails(String contactDetails) throws IllegalArgumentException {
        if (contactDetails == null || contactDetails.trim().isEmpty()) {
            throw new IllegalArgumentException("Contact details cannot be empty.");
        }
        this.contactDetails = contactDetails;
    }

    public List<String> getBookingHistory() {
        return new ArrayList<>(bookingHistory);
    }

    public double getTotalSpent() {
        return totalSpent;
    }

    public void addBooking(String bookingDetails, double amount) {
        bookingHistory.add(bookingDetails);
        totalSpent += amount;
    }

    public void printInvoice(double currentAmount) {
        System.out.println("\n====================================");
        System.out.println("           HOTEL INVOICE           ");
        System.out.println("====================================");
        System.out.printf("Date: %s%n", LocalDate.now());
        System.out.println();
        System.out.printf("Customer Name: %s%n", name);
        System.out.printf("Contact Information: %s%n", contactDetails);
        System.out.println("------------------------------------");
        System.out.println("Booking Summary:");
        if (!bookingHistory.isEmpty()) {
            System.out.printf("%s%n", bookingHistory.get(bookingHistory.size() - 1));
        }
        System.out.println("------------------------------------");
        System.out.printf("Current Booking Amount: PKR %.2f%n", currentAmount);
        System.out.printf("Total Amount Spent: PKR %.2f%n", totalSpent);
        System.out.println("====================================");
        System.out.println("           THANK YOU!              ");
        System.out.println("  We look forward to serving you!  ");
        System.out.println("====================================\n");
    }
}

// Reservation Class
class Reservation {
    private Customer customer;
    private Room room;
    private LocalDate startDate;
    private LocalDate endDate;
    private double totalAmount;
    private String status;
    private String reservationId;

    public Reservation(Customer customer, Room room, LocalDate startDate, LocalDate endDate) throws ReservationException {
        if (startDate == null || endDate == null) {
            throw new ReservationException("Start date and end date cannot be null.");
        }

        LocalDate today = LocalDate.now();
        // Allow bookings starting today or in the future
        if (endDate.isBefore(startDate)) {
            throw new ReservationException("End date cannot be before start date.");
        }
        if (startDate.isBefore(today)) {
            throw new ReservationException("Start date must be today or a future date.");
        }

        this.customer = customer;
        this.room = room;
        this.startDate = startDate;
        this.endDate = endDate;
        this.status = "CONFIRMED";
        this.reservationId = generateReservationId();
        calculateAmount();
    }

    // Getter and Setter Methods
    public Customer getCustomer() {
        return customer;
    }

    public void setCustomer(Customer customer) throws ReservationException {
        if (customer == null) {
            throw new ReservationException("Customer cannot be null.");
        }
        this.customer = customer;
    }

    public Room getRoom() {
        return room;
    }

    public void setRoom(Room room) throws ReservationException {
        if (room == null) {
            throw new ReservationException("Room cannot be null.");
        }
        this.room = room;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) throws ReservationException {
        if (startDate == null) {
            throw new ReservationException("Start date cannot be null.");
        }
        this.startDate = startDate;
        calculateAmount();
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public void setEndDate(LocalDate endDate) throws ReservationException {
        if (endDate == null) {
            throw new ReservationException("End date cannot be null.");
        }
        this.endDate = endDate;
        calculateAmount();
    }

    public double getTotalAmount() {
        return totalAmount;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) throws ReservationException {
        if (status == null || status.isEmpty()) {
            throw new ReservationException("Status cannot be empty.");
        }
        this.status = status;
    }

    public String getReservationId() {
        return reservationId;
    }

    private String generateReservationId() {
        return "RES" + (System.currentTimeMillis() % 10000);
    }

    private void calculateAmount() {
        long days = ChronoUnit.DAYS.between(startDate, endDate);
        // Ensure at least one day is charged
        this.totalAmount = room.getPrice() * (days > 0 ? days : 1);
    }

    @Override
    public String toString() {
        return String.format("Reservation ID: %s\nCustomer: %s\nRoom: %s (%s)\nDates: %s to %s\nStatus: %s\nTotal Amount: PKR %.2f",
                reservationId, customer.getName(), room.getRoomNumber(), room.getRoomType(), startDate, endDate, status, totalAmount);
    }
}

// RoomSummary Class
class RoomSummary {
    private String roomType;
    private double price;
    private List<String> amenities;
    private int totalRooms = 0;
    private int availableRooms = 0;

    public RoomSummary(Room room) {
        this.roomType = room.getRoomType();
        this.price = room.getPrice();
        this.amenities = room.getAmenities();
    }

    // Getter Methods
    public String getRoomType() {
        return roomType;
    }

    public double getPrice() {
        return price;
    }

    public List<String> getAmenities() {
        return new ArrayList<>(amenities);
    }

    public int getTotalRooms() {
        return totalRooms;
    }

    public int getAvailableRooms() {
        return availableRooms;
    }

    public void incrementCount(boolean isAvailable) {
        totalRooms++;
        if (isAvailable) availableRooms++;
    }

    @Override
    public String toString() {
        return String.format("%s:\n  Price: PKR %.2f per night\n  Available: %d/%d rooms\n  Amenities: %s\n",
                roomType, price, availableRooms, totalRooms, String.join(", ", amenities));
    }
}

// Hotel Class
class Hotel {
    private List<Room> rooms;
    private List<Customer> customers;
    private List<Reservation> reservations;

    public Hotel() {
        rooms = new ArrayList<>();
        customers = new ArrayList<>();
        reservations = new ArrayList<>();
        try {
            initializeRooms();
        } catch (RoomException e) {
            System.out.println("Error initializing rooms: " + e.getMessage());
        }
    }

    private void initializeRooms() throws RoomException {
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

    public void addRoom(String roomType, String roomNumber, double price, List<String> amenities) throws RoomException {
        for (Room room : rooms) {
            if (room.getRoomNumber().equals(roomNumber)) {
                throw new RoomException("Room number " + roomNumber + " already exists.");
            }
        }
        Room room = new Room(roomType, roomNumber, price, amenities);
        rooms.add(room);
    }

    public void displayRoomTypes() {
        Map<String, RoomSummary> summaryMap = new HashMap<>();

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
        boolean anyAvailable = false;
        for (Room room : rooms) {
            if (room.isAvailable()) {
                anyAvailable = true;
                System.out.println("\n" + room.getDetails());
            }
        }
        if (!anyAvailable) {
            System.out.println("No rooms are currently available.");
        }
        System.out.println("====================================");
    }

    public void createReservation(String customerName, String contactDetails, String roomType,
                                  String startDateStr, String endDateStr) {
        try {
            // Validate inputs
            if (customerName == null || customerName.trim().isEmpty()) {
                throw new IllegalArgumentException("Customer name cannot be empty.");
            }
            if (contactDetails == null || contactDetails.trim().isEmpty()) {
                throw new IllegalArgumentException("Contact details cannot be empty.");
            }
            if (roomType == null || roomType.trim().isEmpty()) {
                throw new IllegalArgumentException("Room type cannot be empty.");
            }
            if (startDateStr == null || startDateStr.trim().isEmpty() ||
                    endDateStr == null || endDateStr.trim().isEmpty()) {
                throw new IllegalArgumentException("Start date and end date cannot be empty.");
            }

            Room availableRoom = findAvailableRoom(roomType);

            if (availableRoom == null) {
                System.out.println("Error: No available rooms for the selected type.");
                return;
            }

            LocalDate startDate;
            LocalDate endDate;
            try {
                startDate = LocalDate.parse(startDateStr);
                endDate = LocalDate.parse(endDateStr);
            } catch (DateTimeParseException e) {
                System.out.println("Error: Invalid date format. Please use YYYY-MM-DD.");
                return;
            }

            Reservation reservation;
            try {
                Customer customer = findOrCreateCustomer(customerName, contactDetails);
                reservation = new Reservation(customer, availableRoom, startDate, endDate);

                reservations.add(reservation);
                availableRoom.updateAvailability(false);
                reservation.getCustomer().addBooking(reservation.toString(), reservation.getTotalAmount());

                System.out.println("\nReservation successful!");
                reservation.getCustomer().printInvoice(reservation.getTotalAmount());
            } catch (ReservationException e) {
                System.out.println("Error: " + e.getMessage());
            }

        } catch (IllegalArgumentException e) {
            System.out.println("Error: " + e.getMessage());
        }
    }

    public void searchReservation(String searchTerm) {
        boolean found = false;
        System.out.println("\nSearch Results:");
        System.out.println("====================================");
        for (Reservation reservation : reservations) {
            if (reservation.getReservationId().equalsIgnoreCase(searchTerm) ||
                    reservation.getCustomer().getName().toLowerCase().contains(searchTerm.toLowerCase())) {
                System.out.println("\n" + reservation);
                found = true;
            }
        }
        if (!found) {
            System.out.println("No reservations found matching: " + searchTerm);
        }
        System.out.println("====================================");
    }

    public void displayCustomerHistory(String name) {
        boolean found = false;
        for (Customer customer : customers) {
            if (customer.getName().equalsIgnoreCase(name)) {
                System.out.println("\nCustomer History for " + customer.getName());
                System.out.println("====================================");
                System.out.println("Contact: " + customer.getContactDetails());
                System.out.println("Total Spent: PKR " + customer.getTotalSpent());
                System.out.println("\nBooking History:");
                for (String booking : customer.getBookingHistory()) {
                    System.out.println("\n" + booking);
                }
                found = true;
                break;
            }
        }
        if (!found) {
            System.out.println("Customer not found: " + name);
        }
    }

    public void updateCustomerContact(String name, String newContact) {
        boolean found = false;
        for (Customer customer : customers) {
            if (customer.getName().equalsIgnoreCase(name)) {
                try {
                    customer.setContactDetails(newContact);
                    System.out.println("Contact information updated successfully for " + name);
                } catch (IllegalArgumentException e) {
                    System.out.println("Error updating contact details: " + e.getMessage());
                }
                found = true;
                break;
            }
        }
        if (!found) {
            System.out.println("Customer not found: " + name);
        }
    }

    public void displayRoomPrices() {
        System.out.println("\nRoom Prices:");
        System.out.println("====================================");
        Map<String, Double> priceMap = new TreeMap<>();
        for (Room room : rooms) {
            priceMap.putIfAbsent(room.getRoomType(), room.getPrice());
        }
        for (Map.Entry<String, Double> entry : priceMap.entrySet()) {
            System.out.printf("%s: PKR %.2f per night%n", entry.getKey(), entry.getValue());
        }
        System.out.println("====================================");
    }

    private Room findAvailableRoom(String roomType) {
        for (Room room : rooms) {
            if (room.isAvailable() && room.getRoomType().equalsIgnoreCase(roomType)) {
                return room;
            }
        }
        return null;
    }

    private Customer findOrCreateCustomer(String name, String contactDetails) throws IllegalArgumentException {
        for (Customer customer : customers) {
            if (customer.getName().equalsIgnoreCase(name) &&
                    customer.getContactDetails().equalsIgnoreCase(contactDetails)) {
                return customer;
            }
        }
        Customer newCustomer = new Customer(name, contactDetails);
        customers.add(newCustomer);
        return newCustomer;
    }

    public void displayReservations() {
        if (reservations.isEmpty()) {
            System.out.println("\nNo reservations found.");
            return;
        }

        System.out.println("\nAll Reservations:");
        System.out.println("====================================");
        for (Reservation reservation : reservations) {
            System.out.println("\n" + reservation);
        }
        System.out.println("====================================");
    }

    // Get unique room types for selection
    public List<String> getUniqueRoomTypes() {
        Set<String> roomTypes = new TreeSet<>();
        for (Room room : rooms) {
            roomTypes.add(room.getRoomType());
        }
        return new ArrayList<>(roomTypes);
    }
}

// Main Class
public class HotelBookingSystemApp {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Hotel hotel = new Hotel();
        boolean running = true;

        while (running) {
            try {
                displayMainMenu();
                String input = sc.nextLine().trim();
                int choice;
                try {
                    choice = Integer.parseInt(input);
                } catch (NumberFormatException e) {
                    throw new IllegalArgumentException("Invalid input. Please enter a number between 1 and 4.");
                }

                switch (choice) {
                    case 1:
                        handleRoomInformation(hotel, sc);
                        break;
                    case 2:
                        handleReservations(hotel, sc);
                        break;
                    case 3:
                        handleCustomerServices(hotel, sc);
                        break;
                    case 4:
                        System.out.println("\nThank you for using Hotel Booking System!");
                        running = false;
                        sc.close();
                        break;
                    default:
                        System.out.println("Invalid choice. Please enter a number between 1 and 4.");
                        pressEnterToContinue(sc);
                }
            } catch (IllegalArgumentException e) {
                System.out.println("Input Error: " + e.getMessage());
                pressEnterToContinue(sc);
            }
        }
    }

    private static void displayMainMenu() {
        clearScreen();
        System.out.println("\n=== Hotel Booking System Main Menu ===");
        System.out.println("1. Room Information");
        System.out.println("2. Reservations");
        System.out.println("3. Customer Services");
        System.out.println("4. Exit");
        System.out.print("Enter your choice: ");
    }

    private static void handleRoomInformation(Hotel hotel, Scanner sc) {
        boolean submenu = true;
        while (submenu) {
            clearScreen();
            System.out.println("\n=== Room Information Menu ===");
            System.out.println("1. Display Room Types and Availability");
            System.out.println("2. Display Available Rooms");
            System.out.println("3. Display Room Prices");
            System.out.println("4. Back to Main Menu");
            System.out.print("Enter your choice: ");

            try {
                String input = sc.nextLine().trim();
                int choice = Integer.parseInt(input);
                switch (choice) {
                    case 1:
                        hotel.displayRoomTypes();
                        pressEnterToContinue(sc);
                        break;
                    case 2:
                        hotel.displayAvailableRooms();
                        pressEnterToContinue(sc);
                        break;
                    case 3:
                        hotel.displayRoomPrices();
                        pressEnterToContinue(sc);
                        break;
                    case 4:
                        submenu = false;
                        break;
                    default:
                        System.out.println("Invalid choice. Please enter a number between 1 and 4.");
                        pressEnterToContinue(sc);
                }
            } catch (NumberFormatException e) {
                System.out.println("Invalid input. Please enter a number.");
                pressEnterToContinue(sc);
            }
        }
    }

    private static void handleReservations(Hotel hotel, Scanner sc) {
        boolean submenu = true;
        while (submenu) {
            clearScreen();
            System.out.println("\n=== Reservations Menu ===");
            System.out.println("1. Create New Reservation");
            System.out.println("2. Display All Reservations");
            System.out.println("3. Search Reservation");
            System.out.println("4. Back to Main Menu");
            System.out.print("Enter your choice: ");

            try {
                String input = sc.nextLine().trim();
                int choice = Integer.parseInt(input);
                switch (choice) {
                    case 1:
                        createNewReservation(hotel, sc);
                        pressEnterToContinue(sc);
                        break;
                    case 2:
                        hotel.displayReservations();
                        pressEnterToContinue(sc);
                        break;
                    case 3:
                        searchReservation(hotel, sc);
                        pressEnterToContinue(sc);
                        break;
                    case 4:
                        submenu = false;
                        break;
                    default:
                        System.out.println("Invalid choice. Please enter a number between 1 and 4.");
                        pressEnterToContinue(sc);
                }
            } catch (NumberFormatException e) {
                System.out.println("Invalid input. Please enter a number.");
                pressEnterToContinue(sc);
            }
        }
    }

    private static void handleCustomerServices(Hotel hotel, Scanner sc) {
        boolean submenu = true;
        while (submenu) {
            clearScreen();
            System.out.println("\n=== Customer Services Menu ===");
            System.out.println("1. View Customer History");
            System.out.println("2. Update Customer Information");
            System.out.println("3. Customer Support");
            System.out.println("4. Back to Main Menu");
            System.out.print("Enter your choice: ");

            try {
                String input = sc.nextLine().trim();
                int choice = Integer.parseInt(input);
                switch (choice) {
                    case 1:
                        viewCustomerHistory(hotel, sc);
                        pressEnterToContinue(sc);
                        break;
                    case 2:
                        updateCustomerInfo(hotel, sc);
                        pressEnterToContinue(sc);
                        break;
                    case 3:
                        displayCustomerSupport();
                        pressEnterToContinue(sc);
                        break;
                    case 4:
                        submenu = false;
                        break;
                    default:
                        System.out.println("Invalid choice. Please enter a number between 1 and 4.");
                        pressEnterToContinue(sc);
                }
            } catch (NumberFormatException e) {
                System.out.println("Invalid input. Please enter a number.");
                pressEnterToContinue(sc);
            }
        }
    }

    private static void createNewReservation(Hotel hotel, Scanner sc) {
        clearScreen();
        System.out.println("\n=== Create New Reservation ===");
        String name;
        while (true) {
            System.out.print("Enter Customer Name (or type 'cancel' to abort): ");
            name = sc.nextLine().trim();
            if (name.equalsIgnoreCase("cancel")) {
                System.out.println("Reservation process cancelled.");
                return;
            }
            if (isValidName(name)) {
                break;
            } else {
                System.out.println("Invalid name. Name should contain only letters and spaces. Please try again.");
            }
        }

        String contactDetails;
        while (true) {
            System.out.print("Enter Contact Details (11-digit phone number, e.g., 03123456789) or type 'cancel' to abort: ");
            contactDetails = sc.nextLine().trim();
            if (contactDetails.equalsIgnoreCase("cancel")) {
                System.out.println("Reservation process cancelled.");
                return;
            }
            if (isValidContact(contactDetails)) {
                break;
            } else {
                System.out.println("Invalid contact details. Please enter exactly 11 digits starting with '03'.");
            }
        }

        // Display available room types with numbers
        List<String> roomTypes = hotel.getUniqueRoomTypes();
        if (roomTypes.isEmpty()) {
            System.out.println("No room types available.");
            return;
        }

        System.out.println("\nAvailable Room Types:");
        for (int i = 0; i < roomTypes.size(); i++) {
            System.out.printf("%d. %s%n", i + 1, roomTypes.get(i));
        }

        int roomTypeChoice = -1;
        while (true) {
            System.out.print("Select Room Type by entering the corresponding number (or type 'cancel' to abort): ");
            String input = sc.nextLine().trim();
            if (input.equalsIgnoreCase("cancel")) {
                System.out.println("Reservation process cancelled.");
                return;
            }
            try {
                roomTypeChoice = Integer.parseInt(input);
                if (roomTypeChoice >= 1 && roomTypeChoice <= roomTypes.size()) {
                    break;
                } else {
                    System.out.println("Invalid choice. Please select a number from the list.");
                }
            } catch (NumberFormatException e) {
                System.out.println("Invalid input. Please enter a valid number.");
            }
        }

        String selectedRoomType = roomTypes.get(roomTypeChoice - 1);
        System.out.println("Selected Room Type: " + selectedRoomType);

        // Simplify date entry by allowing relative days from today
        LocalDate today = LocalDate.now();
        LocalDate startDate = null;
        LocalDate endDate = null;

        while (true) {
            System.out.print("Enter Start Date as number of days from today (e.g., 0 for today, 1 for tomorrow) or type 'cancel' to abort: ");
            String input = sc.nextLine().trim();
            if (input.equalsIgnoreCase("cancel")) {
                System.out.println("Reservation process cancelled.");
                return;
            }
            try {
                int daysFromToday = Integer.parseInt(input);
                if (daysFromToday < 0) {
                    System.out.println("Number of days cannot be negative. Please try again.");
                    continue;
                }
                startDate = today.plusDays(daysFromToday);
                break;
            } catch (NumberFormatException e) {
                System.out.println("Invalid input. Please enter a valid number.");
            }
        }

        while (true) {
            System.out.print("Enter End Date as number of days from today (must be after Start Date) or type 'cancel' to abort: ");
            String input = sc.nextLine().trim();
            if (input.equalsIgnoreCase("cancel")) {
                System.out.println("Reservation process cancelled.");
                return;
            }
            try {
                int daysFromToday = Integer.parseInt(input);
                endDate = today.plusDays(daysFromToday);
                if (endDate.isBefore(startDate)) {
                    System.out.println("End date must be after or equal to the Start Date. Please try again.");
                    continue;
                }
                break;
            } catch (NumberFormatException e) {
                System.out.println("Invalid input. Please enter a valid number.");
            }
        }

        System.out.printf("Selected Start Date: %s%n", startDate);
        System.out.printf("Selected End Date: %s%n", endDate);
        System.out.println();

        // Proceed with reservation
        hotel.createReservation(name, contactDetails, selectedRoomType,
                startDate.toString(), endDate.toString());
    }

    private static boolean isValidName(String name) {
        // Regex: Only letters (both cases) and spaces, at least one character
        return name != null && name.matches("^[A-Za-z ]+$");
    }

    private static boolean isValidContact(String contact) {
        // Regex: Exactly 11 digits starting with '03'
        return contact != null && contact.matches("^03\\d{9}$");
    }

    private static void searchReservation(Hotel hotel, Scanner sc) {
        clearScreen();
        System.out.print("\nEnter Reservation ID or Customer Name: ");
        String searchTerm = sc.nextLine().trim();
        hotel.searchReservation(searchTerm);
    }

    private static void viewCustomerHistory(Hotel hotel, Scanner sc) {
        clearScreen();
        System.out.print("\nEnter Customer Name: ");
        String name = sc.nextLine().trim();
        hotel.displayCustomerHistory(name);
    }

    private static void updateCustomerInfo(Hotel hotel, Scanner sc) {
        clearScreen();
        System.out.print("\nEnter Customer Name: ");
        String name = sc.nextLine().trim();
        String newContact;
        while (true) {
            System.out.print("Enter New Contact Details (11-digit phone number starting with '03') or type 'cancel' to abort: ");
            newContact = sc.nextLine().trim();
            if (newContact.equalsIgnoreCase("cancel")) {
                System.out.println("Update process cancelled.");
                return;
            }
            if (isValidContact(newContact)) {
                break;
            } else {
                System.out.println("Invalid contact details. Please enter exactly 11 digits starting with '03'.");
            }
        }
        hotel.updateCustomerContact(name, newContact);
    }

    private static void displayCustomerSupport() {
        clearScreen();
        System.out.println("\n=== Customer Support Information ===");
        System.out.println("Contact us:");
        System.out.println("Phone: 1-800-HOTEL-HELP");
        System.out.println("Email: support@hotel.com");
        System.out.println("Available 24/7 for your assistance");
    }

    private static void clearScreen() {
        // This method attempts to clear the console screen.
        // Note: It might not work on all systems.
        System.out.print("\033[H\033[2J");
        System.out.flush();
    }

    private static void pressEnterToContinue(Scanner scanner) {
        System.out.println("\nPress Enter to continue...");
        scanner.nextLine();
    }
}
