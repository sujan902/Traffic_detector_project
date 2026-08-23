import unittest
from app.engines.queue_engine import (
    calculate_base_wait,
    calculate_adjusted_wait,
    calculate_queue_health,
    recommend_wait_action,
    explain_wait_breakdown
)

class TestQueueEngine(unittest.TestCase):
    def test_calculate_base_wait(self):
        base = calculate_base_wait(people_ahead=39, avg_service_time=2.5, active_resources=2)
        self.assertEqual(round(base, 2), 48.75)

    def test_calculate_base_wait_zero_resources(self):
        base = calculate_base_wait(people_ahead=10, avg_service_time=3.0, active_resources=0)
        self.assertEqual(base, 30.0)

    def test_calculate_adjusted_wait_range(self):
        min_w, max_w, avg_w = calculate_adjusted_wait(
            people_ahead=39,
            avg_service_time=2.5,
            active_resources=2
        )
        self.assertLess(min_w, max_w)
        self.assertGreaterEqual(min_w, 30)
        self.assertLessEqual(max_w, 70)

    def test_calculate_queue_health(self):
        self.assertEqual(calculate_queue_health(15)["level"], "LOW")
        self.assertEqual(calculate_queue_health(35)["level"], "MODERATE")
        self.assertEqual(calculate_queue_health(75)["level"], "HIGH")
        self.assertEqual(calculate_queue_health(130)["level"], "CRITICAL")

    def test_recommend_wait_action(self):
        rec = recommend_wait_action(available_time_minutes=30, estimated_wait_min=45, estimated_wait_max=60)
        self.assertEqual(rec["action"], "DONT_WAIT")
        self.assertFalse(rec["suitable"])

        rec2 = recommend_wait_action(available_time_minutes=60, estimated_wait_min=35, estimated_wait_max=45)
        self.assertEqual(rec2["action"], "WAIT")
        self.assertTrue(rec2["suitable"])

    def test_explain_wait_breakdown(self):
        ex = explain_wait_breakdown(people_ahead=39, avg_service_time=2.5, active_resources=2)
        self.assertEqual(len(ex["breakdown"]), 3)
        self.assertGreater(ex["final_estimate_min"], 0)

if __name__ == "__main__":
    unittest.main()
