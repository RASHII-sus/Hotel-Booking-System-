from tests.base import BaseApiTestCase


class TestCustomersApi(BaseApiTestCase):
    def test_create_and_update_customer(self):
        created = self.client.post(
            "/api/customers",
            json={"name": "Sara Ahmed", "contactDetails": "03009998877"},
        )
        self.assertEqual(created.status_code, 201)
        cust_id = created.get_json()["customer"]["id"]

        updated = self.client.patch(
            f"/api/customers/{cust_id}",
            json={"name": "Sara Khan", "contactDetails": "03001112233"},
        )
        self.assertEqual(updated.status_code, 200)
        self.assertEqual(updated.get_json()["customer"]["name"], "Sara Khan")
        self.assertEqual(updated.get_json()["customer"]["contactDetails"], "03001112233")
