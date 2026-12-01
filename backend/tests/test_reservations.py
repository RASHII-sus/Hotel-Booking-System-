from datetime import date, timedelta

from tests.base import BaseApiTestCase


class TestReservationsApi(BaseApiTestCase):
    def test_reservation_lifecycle_and_validation(self):
        today = date.today()
        tomorrow = today + timedelta(days=1)
        three_days = today + timedelta(days=3)
        four_days = today + timedelta(days=4)

        bad_phone = self.client.post(
            "/api/reservations",
            json={
                "customerName": "Ali Khan",
                "contactDetails": "12345",
                "roomType": "Deluxe",
                "startDate": today.isoformat(),
                "endDate": tomorrow.isoformat(),
            },
        )
        self.assertEqual(bad_phone.status_code, 400)

        created = self.client.post(
            "/api/reservations",
            json={
                "customerName": "Ali Khan",
                "contactDetails": "03123456789",
                "roomType": "Deluxe",
                "roomNumber": "201",
                "startDate": today.isoformat(),
                "endDate": three_days.isoformat(),
            },
        )
        self.assertEqual(created.status_code, 201)
        res_id = created.get_json()["reservation"]["reservationId"]
        self.assertEqual(created.get_json()["reservation"]["totalAmount"], 3600.0)

        checked_in = self.client.post(f"/api/reservations/{res_id}/checkin")
        self.assertEqual(checked_in.status_code, 200)
        self.assertEqual(checked_in.get_json()["reservation"]["status"], "CHECKED_IN")

        updated = self.client.patch(
            f"/api/reservations/{res_id}",
            json={"startDate": today.isoformat(), "endDate": four_days.isoformat(), "roomNumber": "301"},
        )
        self.assertEqual(updated.status_code, 200)
        self.assertEqual(updated.get_json()["reservation"]["roomNumber"], "301")
        self.assertEqual(updated.get_json()["reservation"]["totalAmount"], 7200.0)

        checked_out = self.client.post(f"/api/reservations/{res_id}/checkout")
        self.assertEqual(checked_out.status_code, 200)
        self.assertEqual(checked_out.get_json()["reservation"]["status"], "CHECKED_OUT")
