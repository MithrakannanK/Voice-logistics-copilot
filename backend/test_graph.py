from app.agents.graph import copilot_graph

def test_intent(transcription: str):
    print(f"\n--- Testing transcription: '{transcription}' ---")
    initial_state = {
        "transcription": transcription,
        "driver_speed": 0.0,
    }
    result = copilot_graph.invoke(initial_state)
    print("Intent:", result.get("intent"))
    print("Plan:", result.get("plan"))
    if result.get("current_order"):
        print("Order:", result.get("current_order").id)
    print("Reply:", result.get("reply_text"))
    print("Action:", result.get("action_type"))

if __name__ == "__main__":
    test_intent("Next delivery please")
    test_intent("Navigate to customer")
    test_intent("Order delivered successfully")
