package src.hotelbooking;
// Reservation.java
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

public class Reservation {
    private Customer customer;
    private Room room;
    private LocalDate startDate;
    private LocalDate endDate;
    private double totalAmount;
    private String status;
    private String reservationId;

    public Reservation(Customer customer, Room room, LocalDate startDate, LocalDate endDate) {
        if (endDate.isBefore(startDate) || endDate.equals(startDate)) {
            throw new IllegalArgumentException("End date must be after start date.");
        }
        this.customer = customer;
        this.room = room;
        this.startDate = startDate;
        this.endDate = endDate;
        this.status = "CONFIRMED";
        this.reservationId = generateReservationId();
        calculateAmount();
    }

    private String generateReservationId() {
        return "RES" + System.currentTimeMillis() % 10000;
    }

    public void calculateAmount() {
        long days = ChronoUnit.DAYS.between(startDate, endDate);
        this.totalAmount = room.getPrice() * days;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getStatus() {
        return status;
    }
    
    public String getReservationId() {
        return reservationId;
    }

    public Room getRoom() {
        return room;
    }

    public Customer getCustomer() {
        return customer;
    }

    public void setStartDate(LocalDate startDate) {
        if (endDate.isBefore(startDate) || endDate.equals(startDate)) {
            throw new IllegalArgumentException("End date must be after start date.");
        }
        this.startDate = startDate;
    }

    public void setEndDate(LocalDate endDate) {
        if (endDate.isBefore(startDate) || endDate.equals(startDate)) {
            throw new IllegalArgumentException("End date must be after start date.");
        }
        this.endDate = endDate;
    }

    public double getTotalAmount() {
        return totalAmount;
    }

    @Override
    public String toString() {
        return String.format("Reservation ID: %s\nCustomer: %s\nRoom: %s (%s)\nDates: %s to %s\nStatus: %s\nTotal Amount: $%.2f",
                reservationId, customer.getName(), room.getRoomNumber(), room.getRoomType(),
                startDate, endDate, status, totalAmount);
    }
}
