# Delivery Copilot - Architecture & Multi-Agent Design

## 1. System Overview
**Delivery Copilot** is a voice-first agentic AI system engineered to assist delivery executives throughout their daily workflow without requiring manual mobile screen touches while operating a vehicle.

```mermaid
flowchart TD
    VoiceInput["🎤 Voice Input (Tamil, Hindi, Telugu, Malayalam, English)"] --> AudioPipeline["Speech-to-Text Pipeline (Web Speech API / Whisper)"]
    AudioPipeline --> LangGraphOrchestrator["LangGraph Multi-Agent Orchestrator"]
    
    subgraph MultiAgentGraph["LangGraph Agent Supervisor"]
        LangGraphOrchestrator --> SafetyGuard["🛡️ Safety Guard Agent (Speed > 15 km/h)"]
        LangGraphOrchestrator --> IntentClassifier["🎯 Multilingual Intent Classifier"]
        
        IntentClassifier --> DeliveryNode["📦 Delivery Execution Node"]
        IntentClassifier --> NavNode["🗺️ Dynamic Routing & Navigation Node"]
        IntentClassifier --> CommNode["📞 Customer Communication Node"]
        IntentClassifier --> ScannerNode["📷 Barcode & POD Verification Node"]
        IntentClassifier --> RAGNode["📚 Delivery Policy RAG Node"]
        IntentClassifier --> ReportingNode["📊 Driver Earnings & Reporting Node"]
    end
    
    DeliveryNode --> DB[(PostgreSQL / SQLite Storage)]
    NavNode --> RouteOptimizer["Route Optimization (TSP Heuristic + Traffic Friction)"]
    RAGNode --> PolicyKB["RAG SOP Knowledge Base"]
    
    MultiAgentGraph --> TTS["🔊 Indic Text-to-Speech Engine"]
    TTS --> DriverAudio["🎧 Driver Headset / Mobile Speaker"]
```

## 2. Multi-Agent Orchestration Nodes
1. **Safety Agent (`safety_node`)**:
   - Continuously monitors vehicle telemetry.
   - If `current_speed_kmph > 15.0 km/h`, suppresses non-essential UI interaction and forces high-contrast audio-first summaries to avoid driver distraction.
2. **Delivery Agent (`delivery_node`)**:
   - Manages order lifecycles (`PENDING` -> `IN_TRANSIT` -> `DELIVERED`).
   - Retrieves next scheduled drop with parcel count, recipient name, and customer notes.
3. **Navigation Agent (`navigation_node`)**:
   - Computes dynamic turn-by-turn routing using Haversine distance and congestion multipliers.
   - Handles real-time traffic rerouting commands (*"வழியில் டிராஃபிக் அதிகமா இருக்கு, மாற்று வழி காட்டு"*).
4. **Communication Agent (`communication_node`)**:
   - Facilitates masked customer calls and logs call attempts.
   - Automatically triggers SOP when customer is unavailable.
5. **Scanner Agent (`scanner_node`)**:
   - Verifies parcel barcode/QR matches tracking sheet to eliminate wrong-drop penalties.
6. **RAG Agent (`rag_node`)**:
   - Retrieves company SOPs on gate passes, apartment callbox codes, broken packages, and bad weather.
7. **Reporting Agent (`reporting_node`)**:
   - Calculates real-time earnings in Indian Rupees (`₹`) based on ₹65 base per drop + bonuses.

## 3. Indic Multilingual NLP Pipeline
The intent classification pipeline combines:
- **Direct Unicode Range Parsing**: Recognizes native scripts (`\u0B80-\u0BFF` Tamil, `\u0900-\u097F` Devanagari Hindi, `\u0C00-\u0C7F` Telugu, `\u0D00-\u0D7F` Malayalam).
- **Phonetic Transliteration Lexicon**: Parses Romanized speech (Tanglish, Hinglish, Manglish, Telugu Latin).
- **Zero Dollar Policy**: All monetary metrics are strictly evaluated and formatted in Indian Rupees (`₹` / INR).
