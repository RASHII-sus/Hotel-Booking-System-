package src.hotelbooking;
// Customer.java
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public class Customer {
    private String name;
    private String contactDetails;
    private List<String> bookingHistory;
    private double totalSpent;

    public Customer(String name, String contactDetails) {
        this.name = name;
        this.contactDetails = contactDetails;
        this.bookingHistory = new ArrayList<>();
        this.totalSpent = 0;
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
        System.out.printf("%s%n", bookingHistory.get(bookingHistory.size() - 1));
        System.out.println("------------------------------------");
        System.out.printf("Current Booking Amount: $%.2f%n", currentAmount);
        System.out.printf("Total Amount Spent: $%.2f%n", totalSpent);
        System.out.println("====================================");
        System.out.println("           THANK YOU!              ");
        System.out.println("  We look forward to serving you!  ");
        System.out.println("====================================\n");
    }

    public String getName() {
        return name;
    }

    public String getContactDetails() {
        return contactDetails;
    }
}
