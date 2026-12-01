from tests.base import BaseApiTestCase


class TestRoomsApi(BaseApiTestCase):
    def test_seeded_inventory_and_add_update_room(self):
        dash = self.client.get("/api/dashboard").get_json()
        self.assertEqual(dash["stats"]["totalRooms"], 20)
        self.assertEqual(dash["stats"]["availableRooms"], 20)

        added = self.client.post(
            "/api/rooms",
            json={
                "roomNumber": "503",
                "roomType": "Luxury Suite",
                "price": 3800,
                "amenities": ["TV", "WiFi", "Jacuzzi"],
            },
        )
        self.assertEqual(added.status_code, 201)
        self.assertEqual(added.get_json()["room"]["roomNumber"], "503")

        updated = self.client.patch("/api/rooms/503", json={"maintenance": True, "price": 4000})
        self.assertEqual(updated.status_code, 200)
        self.assertTrue(updated.get_json()["room"]["maintenance"])
        self.assertFalse(updated.get_json()["room"]["isAvailable"])
        self.assertEqual(updated.get_json()["room"]["price"], 4000.0)
