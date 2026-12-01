package src.hotelbooking;
// HotelBookingSystem.java
import java.time.LocalDate;
import java.util.Scanner;

public class HotelBookingSystem {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Hotel hotel = new Hotel();

        while (true) {
            System.out.println("\nHotel Booking System:");
            System.out.println("1. Display Room Types and Availability");
            System.out.println("2. Display Available Rooms");
            System.out.println("3. Create Reservation");
            System.out.println("4. Display All Reservations");
            System.out.println("5. Cancel Reservation");
            System.out.println("6. Update Reservation");
            System.out.println("7. Exit");
            System.out.print("Enter your choice: ");

            int choice;
            try {
                choice = Integer.parseInt(sc.nextLine());
            } catch (NumberFormatException e) {
                System.out.println("Invalid input. Please enter a number.");
                continue;
            }

            switch (choice) {
                case 1:
                    hotel.displayRoomTypes();
                    break;
                case 2:
                    hotel.displayAvailableRooms();
                    break;
                case 3:
                    createReservation(hotel, sc);
                    break;
                case 4:
                    hotel.displayReservations();
                    break;
                case 5:
                    cancelReservation(hotel, sc);
                    break;
                case 6:
                    updateReservation(hotel, sc);
                    break;
                case 7:
                    System.out.println("Thank you for using Hotel Booking System!");
                    sc.close();
                    return;
                default:
                    System.out.println("Invalid choice. Please try again.");
            }
        }
    }

    private static void createReservation(Hotel hotel, Scanner sc) {
        try {
            System.out.print("Enter Customer Name: ");
            String name = sc.nextLine().trim();
            validateNotEmpty(name, "Customer Name");

            System.out.print("Enter Contact Details: ");
            String contactDetails = sc.nextLine().trim();
            validateNotEmpty(contactDetails, "Contact Details");

            System.out.print("Enter Room Type: ");
            String roomType = sc.nextLine().trim();
            validateNotEmpty(roomType, "Room Type");

            System.out.print("Enter Start Date (YYYY-MM-DD): ");
            String startDate = sc.nextLine().trim();
            validateDate(startDate);

            System.out.print("Enter End Date (YYYY-MM-DD): ");
            String endDate = sc.nextLine().trim();
            validateDate(endDate);

            hotel.createReservation(name, contactDetails, roomType, startDate, endDate);
        } catch (Exception e) {
            System.out.println("Error: " + e.getMessage());
        }
    }

    private static void cancelReservation(Hotel hotel, Scanner sc) {
        System.out.print("Enter Reservation ID to cancel: ");
        String reservationId = sc.nextLine().trim();
        hotel.cancelReservation(reservationId);
    }

    private static void updateReservation(Hotel hotel, Scanner sc) {
        System.out.print("Enter Reservation ID to update: ");
        String reservationId = sc.nextLine().trim();

        System.out.print("Enter New Start Date (YYYY-MM-DD): ");
        String newStartDate = sc.nextLine().trim();
        validateDate(newStartDate);

        System.out.print("Enter New End Date (YYYY-MM-DD): ");
        String newEndDate = sc.nextLine().trim();
        validateDate(newEndDate);

        hotel.updateReservation(reservationId, newStartDate, newEndDate);
    }

    private static void validateNotEmpty(String input, String fieldName) throws IllegalArgumentException {
        if (input.isEmpty()) {
            throw new IllegalArgumentException(fieldName + " cannot be empty.");
        }
    }

    private static void validateDate(String dateStr) throws IllegalArgumentException {
        try {
            LocalDate.parse(dateStr);
        } catch (Exception e) {
            throw new IllegalArgumentException("Invalid date format for " + dateStr + ". Please use YYYY-MM-DD.");
        }
    }
}
