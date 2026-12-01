package src.hotelbooking;
import java.util.List;

public class Room {
    private String roomType;
    private String roomNumber;
    private double price;
    private boolean isAvailable;
    private List<String> amenities;

    public Room(String roomType, String roomNumber, double price, List<String> amenities) {
        this.roomType = roomType;
        this.roomNumber = roomNumber;
        this.price = price;
        this.isAvailable = true;
        this.amenities = amenities;
    }

    public void updateAvailability(boolean status) {
        this.isAvailable = status;
    }

    public String getRoomType() {
        return roomType;
    }

    public String getRoomNumber() {
        return roomNumber;
    }

    public double getPrice() {
        return price;
    }

    public boolean isAvailable() {
        return isAvailable;
    }

    public List<String> getAmenities() {
        return amenities;
    }

    public String getDetails() {
        return String.format("Room %s: %s\nPrice: $%.2f per night\nAmenities: %s",
                roomNumber, roomType, price, String.join(", ", amenities));
    }
}
 
