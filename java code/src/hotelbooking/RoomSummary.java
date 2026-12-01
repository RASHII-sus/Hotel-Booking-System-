package src.hotelbooking;
// RoomSummary.java
import java.util.List;

public class RoomSummary {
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

    public void incrementCount(boolean isAvailable) {
        totalRooms++;
        if (isAvailable) availableRooms++;
    }

    @Override
    public String toString() {
        return String.format("%s:\n  Price: $%.2f per night\n  Available: %d/%d rooms\n  Amenities: %s\n",
                roomType, price, availableRooms, totalRooms, String.join(", ", amenities));
    }
}
