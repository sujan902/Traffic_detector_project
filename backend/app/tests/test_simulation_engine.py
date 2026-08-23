import unittest
from app.engines.simulation_engine import simulate_queue

class TestSimulationEngine(unittest.TestCase):
    def test_simulate_queue_resource_increase(self):
        res = simulate_queue(
            current_people_waiting=50,
            current_active_resources=3,
            current_avg_service_time=4.5,
            simulated_people_waiting=50,
            simulated_active_resources=4,
            simulated_avg_service_time=4.5
        )
        self.assertTrue(res["impact"]["is_improvement"])
        self.assertLess(res["impact"]["percentage_change"], 0)
        self.assertLess(res["simulation"]["estimated_wait_avg"], res["baseline"]["estimated_wait_avg"])

if __name__ == "__main__":
    unittest.main()
