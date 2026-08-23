import unittest
from app.engines.best_time_engine import (
    classify_historical_confidence,
    analyze_historical_best_times,
    get_combined_best_time_recommendation
)

class TestBestTimeEngine(unittest.TestCase):
    def test_classify_historical_confidence(self):
        c1 = classify_historical_confidence(10)
        self.assertEqual(c1["level"], "INSUFFICIENT")
        self.assertFalse(c1["is_reliable"])

        c2 = classify_historical_confidence(50)
        self.assertEqual(c2["level"], "EARLY_PATTERN")

        c3 = classify_historical_confidence(300)
        self.assertEqual(c3["level"], "MODERATE")

        c4 = classify_historical_confidence(600)
        self.assertEqual(c4["level"], "HIGH")

    def test_cold_start_best_times(self):
        combined = get_combined_best_time_recommendation([], {"has_history": False})
        self.assertTrue(combined["cold_start"])
        self.assertEqual(combined["combined_recommendation"]["badge"], "BUSINESS RECOMMENDED")

    def test_combined_best_times(self):
        b_times = [{"start_time": "15:00", "end_time": "17:00", "notes": "Staffing peak."}]
        hist = {
            "has_history": True,
            "observation_count": 1247,
            "recommended_window": "16:00 – 17:00",
            "average_wait_minutes": 16.0,
            "confidence": {"level": "HIGH"}
        }
        res = get_combined_best_time_recommendation(b_times, hist)
        self.assertFalse(res["cold_start"])
        self.assertEqual(res["combined_recommendation"]["badge"], "⭐ QUEUELESS RECOMMENDED")

if __name__ == "__main__":
    unittest.main()
