import unittest
from app.core.rag_engine import DeliveryRAGEngine

class TestRAG(unittest.TestCase):
    def test_rag_search_unreachable_customer(self):
        engine = DeliveryRAGEngine()
        results = engine.search_policies("customer not answering phone callbox gate")
        self.assertTrue(len(results) > 0)
        top = results[0]
        self.assertTrue(top["category"] in ["CUSTOMER_NOT_AVAILABLE", "GATED_COMMUNITY"])

    def test_rag_search_damaged_package(self):
        engine = DeliveryRAGEngine()
        results = engine.search_policies("damaged leaking parcel box crushed")
        self.assertTrue(len(results) > 0)
        self.assertEqual(results[0]["category"], "DAMAGED_FRAGILE")

if __name__ == "__main__":
    unittest.main()
