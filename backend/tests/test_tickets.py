from tests.base import BaseApiTestCase


class TestTicketsApi(BaseApiTestCase):
    def test_create_and_toggle_support_ticket(self):
        created = self.client.post(
            "/api/tickets",
            json={
                "guestName": "Ali Khan",
                "roomNumber": "301",
                "category": "Housekeeping",
                "message": "Extra towels",
            },
        )
        self.assertEqual(created.status_code, 201)
        ticket_id = created.get_json()["ticket"]["ticketId"]

        toggled = self.client.post(f"/api/tickets/{ticket_id}/toggle")
        self.assertEqual(toggled.status_code, 200)
        self.assertEqual(toggled.get_json()["ticket"]["status"], "RESOLVED")
