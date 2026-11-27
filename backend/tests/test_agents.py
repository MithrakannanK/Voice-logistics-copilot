import unittest
from app.agents.graph import copilot_graph, detect_language, _classify_multilingual_intent

class TestAgents(unittest.TestCase):
    def test_detect_language_unicode(self):
        self.assertEqual(detect_language("அடுத்த டெலிவரி என்ன?"), "ta-IN")
        self.assertEqual(detect_language("अगली डिलीवरी क्या है?"), "hi-IN")
        self.assertEqual(detect_language("తదుపరి డెలివరీ ఏమిటి?"), "te-IN")
        self.assertEqual(detect_language("അടുത്ത ഡെലിവറി ഏതാണ്?"), "ml-IN")
        self.assertEqual(detect_language("Where is my next customer?"), "en-IN")

    def test_detect_language_transliteration(self):
        self.assertEqual(detect_language("adutha delivery enna"), "ta-IN")
        self.assertEqual(detect_language("agla delivery kahan hai"), "hi-IN")
        self.assertEqual(detect_language("thadupari delivery ekkada"), "te-IN")
        self.assertEqual(detect_language("customer evideyanu"), "ml-IN")

    def test_intent_classification(self):
        self.assertEqual(_classify_multilingual_intent("அடுத்த டெலிவரி காட்டு"), "NEXT_DELIVERY")
        self.assertEqual(_classify_multilingual_intent("call customer"), "CALL_CUSTOMER")
        self.assertEqual(_classify_multilingual_intent("heavy traffic find another route"), "TRAFFIC_REROUTE")
        self.assertEqual(_classify_multilingual_intent("parcel scan pannu"), "SCAN_PARCEL")
        self.assertEqual(_classify_multilingual_intent("emergency help me vehicle breakdown"), "SAFETY_CHECK")

    def test_graph_execution_tamil(self):
        initial_state = {
            "transcription": "அடுத்த டெலிவரி என்ன?",
            "driver_speed": 0.0,
            "language": "ta-IN"
        }
        result = copilot_graph.invoke(initial_state)
        self.assertEqual(result.get("intent"), "NEXT_DELIVERY")
        self.assertTrue(result.get("reply_text") is not None)

if __name__ == "__main__":
    unittest.main()
