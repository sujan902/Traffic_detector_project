import unittest
from app.engines.reservation_engine import (
    generate_reservation_reference,
    validate_reservation_booking,
    calculate_release_capacity
)

class TestReservationEngine(unittest.TestCase):
    def test_generate_reservation_reference(self):
        ref = generate_reservation_reference()
        self.assertTrue(ref.startswith("QL-"))
        self.assertEqual(len(ref), 8)

    def test_validate_reservation_booking_capacity(self):
        valid, msg = validate_reservation_booking(current_reserved_count=8, requested_party_size=3, slot_capacity=10)
        self.assertFalse(valid)
        self.assertIn("capacity", msg.lower())

        valid2, msg2 = validate_reservation_booking(current_reserved_count=5, requested_party_size=3, slot_capacity=10)
        self.assertTrue(valid2)

    def test_calculate_release_capacity(self):
        new_count = calculate_release_capacity(current_reserved_count=8, party_size=3)
        self.assertEqual(new_count, 5)

if __name__ == "__main__":
    unittest.main()
