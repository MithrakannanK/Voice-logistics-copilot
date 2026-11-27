import re
from langgraph.graph import StateGraph, END
from app.agents.state import CopilotState
from app.agents.prompts import INTENT_AGENT_PROMPT
from app.repositories.order_repo import order_repo
from app.core.config import settings
from app.core.rag_engine import rag_engine
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import HumanMessage, SystemMessage

# Initialize LLM if key is available
llm = None
if settings.GEMINI_API_KEY and settings.GEMINI_API_KEY != "YOUR_GEMINI_API_KEY":
    try:
        llm = ChatGoogleGenerativeAI(model="gemini-1.5-pro", google_api_key=settings.GEMINI_API_KEY)
    except Exception as e:
        print(f"Failed to initialize Gemini: {e}")

def detect_language(text: str, fallback_lang: str = "en-IN") -> str:
    """Detects whether user is speaking Tamil, Hindi, Telugu, Malayalam, or English."""
    # 1. Unicode Range Checks
    if re.search(r"[\u0B80-\u0BFF]", text): # Tamil Unicode
        return "ta-IN"
    if re.search(r"[\u0900-\u097F]", text): # Devanagari (Hindi)
        return "hi-IN"
    if re.search(r"[\u0C00-\u0C7F]", text): # Telugu Unicode
        return "te-IN"
    if re.search(r"[\u0D00-\u0D7F]", text): # Malayalam Unicode
        return "ml-IN"

    # 2. Latin Transliterated Keywords
    t = text.lower()
    # Tanglish
    if any(k in t for k in ("adutha", "enge", "enga", "pannu", "mudinjidhu", "kuduthachu", "evalo", "romba", "vazhi", "pesu")):
        return "ta-IN"
    # Hinglish
    if any(k in t for k in ("agla", "agli", "karo", "dikhao", "kahan", "kitna", "kamai", "batao", "milao", "aaj")):
        return "hi-IN"
    # Telugu Latin
    if any(k in t for k in ("thadupari", "ekkada", "cheyi", "aipoindi", "entha", "chupinchu", "chesanu", "sampadana")):
        return "te-IN"
    # Malayalam Latin
    if any(k in t for k in ("evide", "evideyanu", "vilikku", "kazhinju", "varumaanam", "kaanikku", "koduthu", "ethra")):
        return "ml-IN"

    return fallback_lang if fallback_lang in ("ta-IN", "hi-IN", "te-IN", "ml-IN") else "en-IN"

def _classify_multilingual_intent(text: str) -> str:
    """Accurate intent classification across Tamil, Hindi, Telugu, Malayalam, and English."""
    t = text.lower()
    
    # 1. Safety & Emergency
    if any(k in t for k in (
        # English
        "accident", "emergency", "crash", "help me", "breakdown", "flat tire", "injury",
        # Tamil
        "விபத்து", "ஆபத்து", "ஹெல்ப்", "வண்டி நின்றிருச்சு", "பழுது", "vandi breakdown", "help venum", "kaapathu",
        # Hindi
        "एक्सीडेंट", "दुर्घटना", "मदद", "गाड़ी खराब", "इमरजेंसी", "madad chahiye", "gaadi kharab",
        # Telugu
        "ప్రమాదం", "సహాయం", "వాహనం పాడైంది", "ఎమర్జెన్సీ", "sahayam kavali", "pramadam",
        # Malayalam
        "അപകടം", "സഹായം വേണം", "വണ്ടി കേടായി", "apakatam", "sahayam venam"
    )):
        return "SAFETY_CHECK"

    # 2. Scanning & Verification
    if any(k in t for k in (
        # English
        "scan", "verify parcel", "barcode", "qr code", "scan package", "check barcode",
        # Tamil
        "ஸ்கேன் பண்ணு", "பார்சல் ஸ்கேன்", "பார்கோடு", "scan pannu", "parcel scan",
        # Hindi
        "स्कैन करो", "पार्सल स्कैन", "बारकोड", "scan karo", "parcel scan",
        # Telugu
        "స్కాన్ చేయి", "పార్సిల్ స్కాన్", "బార్‌కోడ్", "scan cheyi", "parcel scan",
        # Malayalam
        "സ്കാൻ ചെയ്യൂ", "പാഴ്സൽ സ്കാൻ", "ബാർകോഡ്", "scan cheyyoo", "parcel scan"
    )):
        return "SCAN_PARCEL"

    # 3. Customer Communication (Unavailable / Calling)
    if any(k in t for k in (
        # English
        "not answering", "no answer", "didn't answer", "does not pick up", "unanswered", "nobody opening",
        # Tamil
        "போன் எடுக்கல", "எடுக்க மாட்டேங்குது", "கதவு திறக்கல", "யாருமில்ல", "phone edukala", "edukala", "aalu illa",
        # Hindi
        "फोन नहीं उठा रहा", "कोई जवाब नहीं", "दरवाजा बंद है", "phone nahi utha raha", "jawab nahi",
        # Telugu
        "ఫోన్ ఎత్తడం లేదు", "ఎవరూ లేరు", "కాల్ తీయడం లేదు", "phone ettadam ledu", "lift cheyaledu",
        # Malayalam
        "ഫോൺ എടുക്കുന്നില്ല", "ആരുമില്ല", "വാതിൽ തുറക്കുന്നില്ല", "phone edukunnilla", "aarum illa"
    )):
        return "CUSTOMER_UNAVAILABLE"

    if any(k in t for k in (
        # English
        "call customer", "call recipient", "phone the customer", "ring customer", "contact customer", "call",
        # Tamil
        "கால் பண்ணு", "போன் பண்ணு", "பேசு", "கஸ்டமருக்கு போன்", "call pannu", "phone pannu", "call podu",
        # Hindi
        "कॉल करो", "फोन करो", "कस्टमर को फोन", "बात कराओ", "call karo", "phone lagao", "call milao",
        # Telugu
        "కాల్ చేయి", "ఫోన్ చేయి", "మాట్లాడు", "call cheyi", "phone cheyi", "call chey",
        # Malayalam
        "വിളിക്കൂ", "ഫോൺ ചെയ്യൂ", "കസ്റ്റമറെ വിളിക്കൂ", "vilikku", "call cheyyoo", "phone vilikku"
    )):
        return "CALL_CUSTOMER"

    # 4. Navigation & Traffic Rerouting
    if any(k in t for k in (
        # English
        "traffic", "congestion", "jam", "reroute", "faster route", "alternative route", "change my route",
        # Tamil
        "ட்ராபிக் அதிகமா", "வேற வழி", "வேகமான வழி", "ட்ராபிக் ஜாம்", "traffic romba", "vera vazhi", "route maathu",
        # Hindi
        "ट्रैफिक है", "दूसरा रास्ता", "जाम लगा है", "नया रूट", "traffic hai", "dusra rasta", "jam hai",
        # Telugu
        "ట్రాఫిక్ ఎక్కువగా", "వేరే దారి", "వేగవంతమైన రూట్", "traffic ekkuva", "vere daari", "route marchu",
        # Malayalam
        "വലിയ ട്രാഫിക്", "മറ്റൊരു വഴി", "വേഗത്തിലുള്ള റൂട്ട്", "valiya traffic", "mattoru vazhi"
    )):
        return "TRAFFIC_REROUTE"

    # 4. Navigation & Routes
    if any(k in t for k in (
        # English
        "navigate", "navigation", "route", "route navigation", "directions", "how do i get there", "start route", "gps", "map", "take me there", "how to go", "where to go",
        # Tamil
        "வழி", "வழிகாட்டு", "வழி காட்டு", "வழிகாட்டுதல்", "ரூட்", "ரூட் நேவிகேஷன்", "நேவிகேஷன்", "மேப் போடு", "மேப் காட்டு", "மேப்", "டைரக்ஷன்", "திசை", "vali kaatu", "map podu", "direction sollu", "route", "navigation",
        # Hindi
        "रास्ता दिखाओ", "रास्ता", "रूट", "नेविगेशन", "नेविगेट करो", "मैप शुरू करो", "मैप", "दिशाएं", "rasta dikhao", "navigate karo", "map shuru karo",
        # Telugu
        "దారి చూపించు", "దారి", "రూట్", "నావిగేషన్", "రూట్ చూపించు", "నావిగేట్ చేయి", "మ్యాప్", "daari chupinchu", "route chupinchu", "navigate chey",
        # Malayalam
        "വഴി കാണിക്കൂ", "വഴി", "റൂട്ട്", "നാവിഗേഷൻ", "റൂട്ട് കാണിക്കൂ", "നാവിഗേറ്റ് ചെയ്യൂ", "മാപ്പ്", "vazhi kaanikku", "route kaanikku"
    )):
        return "NAVIGATE"

    # 5. Order Management (Delivered / Status)
    if any(k in t for k in (
        # English
        "delivered", "mark as delivered", "completed delivery", "order finished", "done delivery", "reached",
        # Tamil
        "டெலிவரி முடிஞ்சுது", "பார்சல் கொடுத்தாச்சு", "டெலிவர் பண்ணியாச்சு", "delivery mudinjidhu", "parcel kuduthachu", "delivered aaiduchu",
        # Hindi
        "डिलीवरी हो गई", "पार्सल दे दिया", "ऑर्डर पूरा हुआ", "delivery ho gayi", "parcel de diya", "delivered ho gaya",
        # Telugu
        "డెలివరీ పూర్తయింది", "ఆర్డర్ ఇచ్చేశాను", "పూర్తయింది", "delivery aipoindi", "order ichesanu", "delivered aindi",
        # Malayalam
        "ഡെലിവറി കഴിഞ്ഞു", "പാഴ്സൽ കൊടുത്തു", "പൂർത്തിയായി", "delivery kazhinju", "parcel koduthu", "delivered aayi"
    )):
        return "UPDATE_STATUS"

    if any(k in t for k in (
        # English
        "start my deliveries", "start deliveries", "next delivery", "where to now", "next stop", "who is next", "next customer", "where is my next", "show my next",
        # Tamil
        "அடுத்த டெலிவரி", "அடுத்தது யாரு", "அடுத்த ஸ்டாப்", "நெக்ஸ்ட் டெலிவரி", "டெலிவரி தொடங்கு", "adutha delivery", "adutha stop", "next customer yaaru",
        # Hindi
        "अगली डिलीवरी", "अगला स्टॉप", "अगला कस्टमर कौन", "डिलीवरी शुरू करो", "agla delivery", "agla stop", "next delivery kaun hai",
        # Telugu
        "తదుపరి డెలివరీ", "తర్వాతి కస్టమర్ ఎవరు", "తర్వాతి స్టాప్", "నెక్స్ట్ డెలివరీ", "thadupari delivery", "next customer evaru", "next delivery ekkada",
        # Malayalam
        "അടുത്ത ഡെലിവറി", "അടുത്ത കസ്റ്റമർ", "അടുത്ത സ്റ്റോപ്പ്", "adutha delivery", "adutha customer", "next stop evide"
    )):
        return "NEXT_DELIVERY"

    if ("அடுத்த" in t and ("டெலிவரி" in t or "ஆர்டர்" in t or "ஸ்டாப்" in t or "கஸ்டமர்" in t or "யாரு" in t or "என்ன" in t or "டின்னடா" in t)) \
       or ("adutha" in t and ("delivery" in t or "order" in t or "stop" in t or "customer" in t)) \
       or ("agla" in t and ("delivery" in t or "order" in t or "stop" in t or "customer" in t)) \
       or ("next" in t and ("delivery" in t or "order" in t or "stop" in t or "customer" in t or "parcel" in t)):
        return "NEXT_DELIVERY"

    if any(k in t for k in (
        # English
        "repeat", "what was the address", "customer name", "gate code", "notes",
        # Tamil
        "முகவரி என்ன", "திரும்ப சொல்லு", "கேட் கோடு", "address enna", "thirumba sollu", "gate code enna",
        # Hindi
        "पता क्या था", "दोबारा बताओ", "गेट कोड", "address kya tha", "dobara batao", "gate code kya hai",
        # Telugu
        "చిరునామా ఏమిటి", "మళ్ళీ చెప్పు", "గేట్ కోడ్", "address emiti", "malli cheppu", "gate code emiti",
        # Malayalam
        "വിലാസം എന്താണ്", "വീണ്ടും പറയൂ", "ഗേറ്റ് കോഡ്", "address enthaanu", "veendum parayoo", "gate code enthaanu"
    )):
        return "REPEAT_INFO"

    # 6. RAG / Policy
    if any(k in t for k in (
        "policy", "damaged", "broken", "leaking", "signature", "proof of delivery", "sop",
        "பாலிசி", "உடைந்த", "விதிமுறை", "விதிகள்",
        "पॉलिसी", "टूटा हुआ", "नियम",
        "పాలసీ", "నిబంధనలు", "పాడైన",
        "പോളിസി", "തകരാറിലായ"
    )):
        return "RAG_POLICY"

    # 7. Reporting & Earnings
    if any(k in t for k in (
        # English
        "how many", "left", "summary", "stats", "today", "earnings", "performance", "report", "efficiency",
        # Tamil
        "சம்பாத்தியம்", "வருமானம்", "எத்தனை டெலிவரி", "இன்றைய கணக்கு", "ரூபாய்", "evalo aachu", "varumaanam", "earnings evalo",
        # Hindi
        "कमाई", "रुपये", "कितनी डिलीवरी", "आज का हिसाब", "बची है", "kamai kitni hai", "rupaye", "aaj ka hisab",
        # Telugu
        "సంపాదన", "రూపాయలు", "ఎన్ని మిగిలాయి", "లెక్క", "sampadana", "rupayalu", "enno migilayi",
        # Malayalam
        "വരുമാനം", "രൂപ", "എത്ര ബാക്കിയുണ്ട്", "കണക്ക്", "varumaanam", "roopa", "ethra baakki"
    )):
        return "REPORTING"

    return "UNKNOWN"

# --- SUB-AGENT NODES ---

def intent_node(state: CopilotState):
    """Intent Recognition Agent with Multilingual Support."""
    transcription = state.get("transcription", "")
    req_lang = state.get("language", "en-IN")
    
    # Detect language from input text or stick with requested locale
    detected_lang = detect_language(transcription, fallback_lang=req_lang)
    intent = "UNKNOWN"
    confidence = 0.98

    if llm:
        try:
            messages = [
                SystemMessage(content=INTENT_AGENT_PROMPT),
                HumanMessage(content=transcription)
            ]
            response = llm.invoke(messages)
            extracted = response.content.strip().upper()
            if extracted in {"NEXT_DELIVERY", "NAVIGATE", "CALL_CUSTOMER", "UPDATE_STATUS", 
                             "REPEAT_INFO", "SAFETY_CHECK", "REPORTING", "SCAN_PARCEL", 
                             "TRAFFIC_REROUTE", "CUSTOMER_UNAVAILABLE", "RAG_POLICY"}:
                intent = extracted
            else:
                intent = _classify_multilingual_intent(transcription)
        except Exception:
            intent = _classify_multilingual_intent(transcription)
    else:
        intent = _classify_multilingual_intent(transcription)

    # Speed safety lock
    speed = state.get("driver_speed", 0.0)
    is_safe = speed <= settings.SPEED_LOCK_THRESHOLD_KMPH

    return {
        "intent": intent,
        "language": detected_lang,
        "confidence": confidence,
        "is_safe_to_interact": is_safe
    }

def planner_node(state: CopilotState):
    """Planning Agent: Orchestrates which sub-agents to trigger."""
    intent = state.get("intent", "UNKNOWN")
    speed = state.get("driver_speed", 0.0)

    if speed > settings.SPEED_LOCK_THRESHOLD_KMPH and intent in {"SCAN_PARCEL"}:
        return {"plan": ["safety_node"]}

    mapping = {
        "NEXT_DELIVERY": ["delivery_node"],
        "NAVIGATE": ["navigation_node"],
        "TRAFFIC_REROUTE": ["navigation_node"],
        "CALL_CUSTOMER": ["communication_node"],
        "CUSTOMER_UNAVAILABLE": ["communication_node"],
        "UPDATE_STATUS": ["delivery_node"],
        "REPEAT_INFO": ["delivery_node"],
        "SCAN_PARCEL": ["scanner_node"],
        "SAFETY_CHECK": ["safety_node"],
        "RAG_POLICY": ["rag_policy_node"],
        "REPORTING": ["reporting_node"],
        "CONVERSATIONAL_QA": ["conversational_node"]
    }
    plan = mapping.get(intent, ["conversational_node"])
    return {"plan": plan}

def delivery_node(state: CopilotState):
    """Delivery Management Agent with Indian Multilingual Responses."""
    intent = state.get("intent")
    lang = state.get("language", "en-IN")
    order = state.get("current_order") or order_repo.get_next_order()

    if intent in {"NEXT_DELIVERY", "START_DELIVERIES"}:
        if order:
            gate_code = order.gate_code or "None"
            
            if lang == "ta-IN":
                reply = f"உங்கள் அடுத்த டெலிவரி {order.customer_name}. முகவரி: {order.delivery_address}. சேரும் நேரம் {order.eta}. கேட் கோடு: {gate_code}. நேவிகேஷன் தொடங்கவா?"
            elif lang == "hi-IN":
                reply = f"आपकी अगली डिलीवरी {order.customer_name} की है. पता: {order.delivery_address}. पहुंचने का समय {order.eta}. गेट कोड: {gate_code}. क्या नेविगेशन शुरू करें?"
            elif lang == "te-IN":
                reply = f"మీ తదుపరి డెలివరీ {order.customer_name}. చిరునామా: {order.delivery_address}. చేరుకోవడానికి సమయం {order.eta}. గేట్ కోడ్: {gate_code}. నావిగేషన్ ప్రారంభించాలా?"
            elif lang == "ml-IN":
                reply = f"നിങ്ങളുടെ അടുത്ത ഡെലിവറി {order.customer_name}. വിലാസം: {order.delivery_address}. സമയം {order.eta}. ഗേറ്റ് കോഡ്: {gate_code}. നാവിഗേഷൻ തുടങ്ങണമോ?"
            else:
                gate_str = f" Gate code is {order.gate_code}." if order.gate_code else ""
                reply = f"Your next stop is {order.customer_name} at {order.delivery_address}. ETA is {order.eta}.{gate_str} Ready to start navigation?"

            return {
                "current_order": order,
                "reply_text": reply,
                "action_type": "PROMPT_NAVIGATE",
                "data": {"order_id": order.id, "lat": order.lat, "lng": order.lng, "address": order.delivery_address}
            }
        else:
            all_done = {
                "ta-IN": "இன்றைய அனைத்து டெலிவரிகளும் முடிந்தது! மிகச் சிறந்த வேலை.",
                "hi-IN": "आज की सभी डिलीवरी सफलतापूर्वक पूरी हो चुकी हैं! बहुत बढ़िया काम.",
                "te-IN": "ఈరోజు అన్ని డెలివరీలు పూర్తయ్యాయి! అద్భుతమైన పనితనం.",
                "ml-IN": "ഇന്നത്തെ എല്ലാ ഡെലിവറികളും പൂർത്തിയായി! മികച്ച പ്രവർത്തനം.",
                "en-IN": "All assigned deliveries are completed for today! Excellent work."
            }
            return {
                "current_order": None,
                "reply_text": all_done.get(lang, all_done["en-IN"]),
                "action_type": "INFO",
                "data": {"status": "all_completed"}
            }

    elif intent == "UPDATE_STATUS":
        if order:
            order_repo.update_order_status(order.id, "delivered", proof="VOICE_VERIFIED")
            next_stop = order_repo.get_next_order()
            next_name = next_stop.customer_name if next_stop else None

            if lang == "ta-IN":
                next_txt = f" அடுத்த ஸ்டாப்: {next_name}." if next_name else " அதுவே உங்கள் கடைசி டெலிவரி!"
                reply = f"{order.customer_name} ({order.id})-க்கான டெலிவரி வெற்றிகரமாக முடிந்தது என பதிவானது.{next_txt}"
            elif lang == "hi-IN":
                next_txt = f" अगला स्टॉप: {next_name}." if next_name else " यह आपकी आखिरी डिलीवरी थी!"
                reply = f"{order.customer_name} ({order.id}) का ऑर्डर सफलतापूर्वक डिलीवर हो गया है.{next_txt}"
            elif lang == "te-IN":
                next_txt = f" తర్వాతి డెలివరీ: {next_name}." if next_name else " అదే మీ చివరి డెలివరీ!"
                reply = f"{order.customer_name} ({order.id}) డెలివరీ విజయవంతంగా పూర్తయింది.{next_txt}"
            elif lang == "ml-IN":
                next_txt = f" അടുത്ത സ്റ്റോപ്പ്: {next_name}." if next_name else " അത് നിങ്ങളുടെ അവസാനത്തെ ഡെലിവറി ആയിരുന്നു!"
                reply = f"{order.customer_name} ({order.id})-ൻ്റെ ഡെലിവറി വിജയകരമായി പൂർത്തിയായി.{next_txt}"
            else:
                next_txt = f" Next stop is {next_name}." if next_name else " That was your last delivery!"
                reply = f"Marked delivery for {order.customer_name} ({order.id}) as successfully delivered.{next_txt}"

            return {
                "current_order": next_stop,
                "reply_text": reply,
                "action_type": "UPDATE_SUCCESS",
                "data": {"completed_order_id": order.id, "next_order": next_stop.dict() if next_stop else None}
            }
        return {"reply_text": "No active delivery order to mark as completed.", "action_type": "INFO"}

    elif intent == "REPEAT_INFO":
        if order:
            gate = order.gate_code or "None"
            notes = order.delivery_notes or "None"
            if lang == "ta-IN":
                reply = f"தற்போதைய ஆர்டர் {order.id}: கஸ்டமர் {order.customer_name}. முகவரி: {order.delivery_address}. கேட் கோடு: {gate}. குறிப்பு: {notes}"
            elif lang == "hi-IN":
                reply = f"वर्तमान ऑर्डर {order.id}: कस्टमर {order.customer_name}. पता: {order.delivery_address}. गेट कोड: {gate}. निर्देश: {notes}"
            elif lang == "te-IN":
                reply = f"ప్రస్తుత ఆర్డర్ {order.id}: కస్టమర్ {order.customer_name}. చిరునామా: {order.delivery_address}. గేట్ కోడ్: {gate}. గమనిక: {notes}"
            elif lang == "ml-IN":
                reply = f"ഇപ്പോഴത്തെ ഓർഡർ {order.id}: കസ്റ്റമർ {order.customer_name}. വിലാസം: {order.delivery_address}. ഗേറ്റ് കോഡ്: {gate}. കുറിപ്പ്: {notes}"
            else:
                reply = f"Current order {order.id} for {order.customer_name}. Address: {order.delivery_address}. Gate code: {gate}. Notes: {notes}"
            return {"current_order": order, "reply_text": reply, "action_type": "INFO", "data": {"order": order.dict()}}

    return {"reply_text": "Delivery workflow updated.", "action_type": "INFO"}

def navigation_node(state: CopilotState):
    """Conversational Navigation Agent."""
    order = state.get("current_order") or order_repo.get_next_order()
    intent = state.get("intent")
    lang = state.get("language", "en-IN")

    if not order:
        return {"reply_text": "No pending delivery address to navigate to.", "action_type": "INFO"}

    if intent == "TRAFFIC_REROUTE":
        if lang == "ta-IN":
            reply = f"முக்கிய சாலையில் கடும் டிராபிக் உள்ளது. மாற்றுப் பாதை வழியாக 7 நிமிடங்கள் மிச்சப்படுத்தப்பட்டுள்ளது. {order.customer_name}-க்கு இப்போது புதிய நேரம் 11 நிமிடங்கள்."
        elif lang == "hi-IN":
            reply = f"मेन रोड पर भारी ट्रैफिक है. वैकल्पिक रास्ते से 7 मिनट की बचत होगी. {order.customer_name} के लिए नया समय अब 11 मिनट है."
        elif lang == "te-IN":
            reply = f"ప్రధాన రహదారిపై ట్రాఫిక్ ఎక్కువగా ఉంది. ప్రత్యామ్నాయ మార్గం ద్వారా 7 నిమిషాలు ఆదా అవుతాయి. {order.customer_name} వద్దకు కొత్త సమయం 11 నిమిషాలు."
        elif lang == "ml-IN":
            reply = f"പ്രധാന റോഡിൽ വലിയ ട്രാഫിക് ഉണ്ട്. മറ്റൊരു വഴിയിലൂടെ 7 മിനിറ്റ് ലാഭിക്കാം. {order.customer_name}-ലേക്ക് പുതിയ സമയം 11 മിനിറ്റ്."
        else:
            reply = f"Heavy traffic detected on Main Street. Rerouting saves 7 minutes. ETA is now 11 minutes to {order.customer_name}."

        return {
            "current_order": order,
            "reply_text": reply,
            "action_type": "START_NAV",
            "data": {"order_id": order.id, "rerouted": True, "new_eta": "11 mins", "lat": order.lat, "lng": order.lng}
        }

    # Standard NAVIGATE
    if lang == "ta-IN":
        reply = f"{order.customer_name} முகவரிக்கு லைவ் நேவிகேஷன் தொடங்குகிறது: {order.delivery_address}. 300 மீட்டரில் வலதுபுறம் திரும்பவும்."
    elif lang == "hi-IN":
        reply = f"{order.customer_name} के पते के लिए लाइव नेविगेशन शुरू हो रहा है: {order.delivery_address}. 300 मीटर में दाएं मुड़ें."
    elif lang == "te-IN":
        reply = f"{order.customer_name} చిరునామాకు లైవ్ నావిగేషన్ ప్రారంభమవుతోంది: {order.delivery_address}. 300 మీటర్లలో కుడివైపు తిరగండి."
    elif lang == "ml-IN":
        reply = f"{order.customer_name}-ൻ്റെ വിലാസത്തിലേക്ക് ലൈവ് നാവിഗേഷൻ ആരംഭിക്കുന്നു: {order.delivery_address}. 300 മീറ്ററിൽ വലത്തേക്ക് തിരിയുക."
    else:
        reply = f"Starting live voice navigation to {order.delivery_address}. Turn right in 300 meters onto Grand Avenue."

    return {
        "current_order": order,
        "reply_text": reply,
        "action_type": "START_NAV",
        "data": {"order_id": order.id, "address": order.delivery_address, "eta": order.eta, "lat": order.lat, "lng": order.lng}
    }

def communication_node(state: CopilotState):
    """Customer Communication Agent."""
    order = state.get("current_order") or order_repo.get_next_order()
    intent = state.get("intent")
    lang = state.get("language", "en-IN")

    if not order:
        return {"reply_text": "No active customer order to contact.", "action_type": "INFO"}

    if intent == "CUSTOMER_UNAVAILABLE":
        if lang == "ta-IN":
            reply = f"கஸ்டமர் {order.customer_name} போன் எடுக்கவில்லை. தானியங்கி எஸ்.எம்.எஸ் அனுப்பப்பட்டுள்ளது. பாதுகாப்பான இடம் இருந்தால் பார்சலை வைத்து புகைப்பட சான்று எடுக்கவும்."
        elif lang == "hi-IN":
            reply = f"कस्टमर {order.customer_name} फोन नहीं उठा रहे हैं. ऑटोमैटिक एसएमएस भेजा गया है. सुरक्षित जगह पर पार्सल रखकर फोटो प्रूफ दर्ज करें."
        elif lang == "te-IN":
            reply = f"కస్టమర్ {order.customer_name} కాల్ తీయడం లేదు. ఆటోమేటిక్ ఎస్ఎమ్ఎస్ పంపబడింది. సురక్షితమైన స్థలంలో పార్సిల్ ఉంచి ఫోటో తీయండి."
        elif lang == "ml-IN":
            reply = f"കസ്റ്റമർ {order.customer_name} ഫോൺ എടുക്കുന്നില്ല. ഓട്ടോമാറ്റിക് എസ്.എം.എസ് അയച്ചിട്ടുണ്ട്. സുരക്ഷിതമായ സ്ഥലത്ത് പാഴ്സൽ വെച്ച് ഫോട്ടോ പ്രൂഫ് എടുക്കുക."
        else:
            reply = f"Customer {order.customer_name} not answering. SOP protocol activated: Automated SMS notification with tracking link dispatched. If safe porch location exists, take proof of delivery photo."

        return {
            "current_order": order,
            "reply_text": reply,
            "action_type": "CUSTOMER_NOTIFIED",
            "data": {"order_id": order.id, "sms_dispatched": True}
        }

    # CALL_CUSTOMER
    if lang == "ta-IN":
        reply = f"கஸ்டமர் {order.customer_name}-க்கு ({order.customer_phone}) ஹேண்ட்ஸ்-ப்ரீ போன் இணைப்பு செய்யப்படுகிறது..."
    elif lang == "hi-IN":
        reply = f"कस्टमर {order.customer_name} को ({order.customer_phone}) पर हैंड्स-फ्री कॉल कनेक्ट की जा रही है..."
    elif lang == "te-IN":
        reply = f"కస్టమర్ {order.customer_name} కి ({order.customer_phone}) హ్యాండ్స్-ఫ్రీ కాల్ కనెక్ట్ చేయబడుతోంది..."
    elif lang == "ml-IN":
        reply = f"കസ്റ്റമർ {order.customer_name}-ലേക്ക് ({order.customer_phone}) ഹാൻഡ്‌സ്-ഫ്രീ കോൾ കണക്റ്റ് ചെയ്യുന്നു..."
    else:
        reply = f"Connecting hands-free call to {order.customer_name} at {order.customer_phone}..."

    return {
        "current_order": order,
        "reply_text": reply,
        "action_type": "CALL",
        "data": {"order_id": order.id, "customer_name": order.customer_name, "phone": order.customer_phone}
    }

def scanner_node(state: CopilotState):
    """Parcel Verification Agent."""
    order = state.get("current_order") or order_repo.get_next_order()
    lang = state.get("language", "en-IN")
    expected_barcode = order.barcode_data if order else "PKG-88219"

    if lang == "ta-IN":
        reply = f"ஸ்கேனர் திறக்கப்பட்டது. பார்சல் பார்கோடு {expected_barcode}-ஐ கேமராவில் காட்டவும்."
    elif lang == "hi-IN":
        reply = f"स्कैनर खुल गया है. कृपया पार्सल बारकोड {expected_barcode} को कैमरे के सामने रखें."
    elif lang == "te-IN":
        reply = f"స్కానర్ తెరవబడింది. పార్సిల్ బార్‌కోడ్ {expected_barcode} ని కెమెరా ముందు ఉంచండి."
    elif lang == "ml-IN":
        reply = f"സ്കാനർ തുറന്നു. പാഴ്സൽ ബാർകോഡ് {expected_barcode} ക്യാമറയ്ക്ക് നേരെ പിടിക്കുക."
    else:
        reply = f"Scanner opened. Align camera with barcode on package {expected_barcode}."

    return {
        "reply_text": reply,
        "action_type": "SCAN_READY",
        "data": {"expected_barcode": expected_barcode, "order_id": order.id if order else None}
    }

def safety_node(state: CopilotState):
    """Safety Agent."""
    speed = state.get("driver_speed", 0.0)
    intent = state.get("intent")
    lang = state.get("language", "en-IN")

    if intent == "SAFETY_CHECK":
        if lang == "ta-IN":
            reply = "அவசர உதவி நெறிமுறை செயல்படுத்தப்பட்டது! உங்கள் ஜிபிஎஸ் லொகேஷன் மூலம் கன்ட்ரோல் ரூமுக்கு தகவல் தெரிவிக்கப்பட்டுள்ளது. அவசர உதவி எண் 112 தயார்."
        elif lang == "hi-IN":
            reply = "आपातकालीन सहायता प्रोटोकॉल सक्रिय! आपके जीपीएस स्थान के साथ नियंत्रण कक्ष को सूचित कर दिया गया है. आपातकालीन नंबर 112 तैयार है."
        elif lang == "te-IN":
            reply = "అత్యవసర సహాయ ప్రోటోకాల్ ప్రారంభించబడింది! మీ GPS లొకేషన్ కంట్రోల్ రూమ్‌కు పంపబడింది. అత్యవసర నంబర్ 112 సిద్ధంగా ఉంది."
        elif lang == "ml-IN":
            reply = "അടിയന്തര സഹായ പ്രോട്ടോക്കോൾ സജീവമാക്കി! കൺട്രോൾ റൂമിലേക്ക് ലൊക്കേഷൻ അയച്ചു. അടിയന്തര നമ്പർ 112 ലഭ്യമാണ്."
        else:
            reply = "Emergency assistance protocol activated. Hazard signals logged. Dispatch has been alerted with your GPS location. Emergency contact (112) is ready."

        return {"reply_text": reply, "action_type": "EMERGENCY_ALERT", "data": {"emergency_active": True, "speed_kmph": speed}}

    # Speed Lockout
    if lang == "ta-IN":
        reply = f"டிரைவிங் பாதுகாப்பு லாக்: வண்டியின் வேகம் {speed:.0f} கி.மீ/மணி (20 கி.மீ-க்கு மேல்). சாலையில் கவனம் செலுத்த ஸ்கிரீன் லாக் செய்யப்பட்டுள்ளது. குரல் கட்டளைகளை மட்டுமே பயன்படுத்தவும்."
    elif lang == "hi-IN":
        reply = f"ड्राइविंग सुरक्षा लॉक: वाहन की गति {speed:.0f} किमी/घंटा है (20 किमी से अधिक). स्क्रीन लॉक कर दी गई है. कृपया केवल आवाज का उपयोग करें."
    elif lang == "te-IN":
        reply = f"డ్రైవింగ్ సేఫ్టీ లాక్: వాహనం వేగం {speed:.0f} కి.మీ/గం (20 కి.మీ కంటే ఎక్కువ). స్క్రీన్ లాక్ చేయబడింది. కేవలం వాయిస్ మాత్రమే ఉపయోగించండి."
    elif lang == "ml-IN":
        reply = f"ഡ്രൈവിംഗ് സേഫ്റ്റി ലോക്ക്: വാഹന വേഗത {speed:.0f} കി.മീ/മണിക്കൂർ (20 കി.മീ-ൽ കൂടുതൽ). സ്ക്രീൻ ലോക്ക് ചെയ്തു. ശബ്ദ കമാൻഡുകൾ മാത്രം ഉപയോഗിക്കുക."
    else:
        reply = f"Driving Safety Lockout: Vehicle speed is {speed:.0f} km/h (exceeds 20 km/h threshold). Screen interaction disabled. Use voice commands only."

    return {"reply_text": reply, "action_type": "SAFETY_LOCK", "data": {"speed_kmph": speed, "lockout": True}}

def rag_policy_node(state: CopilotState):
    """RAG Policy & SOP Agent."""
    transcription = state.get("transcription", "")
    answer = rag_engine.answer_query(transcription)
    return {
        "reply_text": answer,
        "action_type": "RAG_INFO",
        "data": {"query": transcription}
    }

def reporting_node(state: CopilotState):
    """Reporting Agent: Summarizes metrics in Indian Rupees (INR ₹)."""
    all_orders = order_repo.get_all_orders()
    completed = sum(1 for o in all_orders if o.status == "delivered")
    pending = sum(1 for o in all_orders if o.status in ("pending", "in_transit"))
    failed = sum(1 for o in all_orders if o.status == "failed")
    lang = state.get("language", "en-IN")

    # Indian Delivery partner calculation: ₹65 per successful drop
    earnings_inr = completed * 65.0

    if lang == "ta-IN":
        reply = f"இன்றைய டெலிவரி நிலவரம்: {completed} வெற்றிகரமாக முடிந்தது, {pending} மீதம் உள்ளது, {failed} தோல்வி. இன்றைய மொத்த வருமானம்: ₹{earnings_inr:.2f} ரூபாய். வண்டி பேட்டரி 92% உள்ளது."
    elif lang == "hi-IN":
        reply = f"आज की स्थिति: {completed} डिलीवरी पूरी हुई, {pending} बाकी हैं, {failed} विफल. आपकी आज की कुल कमाई: ₹{earnings_inr:.2f} रुपये. गाड़ी की बैटरी 92% है."
    elif lang == "te-IN":
        reply = f"నేటి పురోగతి: {completed} డెలివరీలు పూర్తయ్యాయి, {pending} మిగిలి ఉన్నాయి, {failed} విఫలమయ్యాయి. నేటి సంపాదన: ₹{earnings_inr:.2f} రూపాయలు. వాహన బ్యాటరీ 92% ఉంది."
    elif lang == "ml-IN":
        reply = f"ഇന്നത്തെ പുരോഗതി: {completed} ഡെലിവറികൾ പൂർത്തിയായി, {pending} എണ്ണം ബാക്കിയുണ്ട്, {failed} പരാജയപ്പെട്ടു. ഇന്നത്തെ വരുമാനം: ₹{earnings_inr:.2f} രൂപ. ബാറ്ററി 92% ഉണ്ട്."
    else:
        reply = f"Today's Progress: {completed} completed, {pending} pending, and {failed} failed. Current earnings: ₹{earnings_inr:.2f}. Vehicle battery is at 92%."

    return {
        "reply_text": reply,
        "action_type": "INFO",
        "data": {
            "completed": completed,
            "pending": pending,
            "failed": failed,
            "earnings_inr": earnings_inr,
            "currency": "INR",
            "currency_symbol": "₹"
        }
    }

def conversational_node(state: CopilotState):
    """
    Intelligent Conversational Agent & General Q&A Handler.
    Answers general driver questions, routing inquiries, policy SOPs, and help prompts.
    """
    transcription = state.get("transcription", "").strip()
    t = transcription.lower()
    lang = state.get("language", "en-IN")
    order = state.get("current_order") or order_repo.get_next_order()

    # 1. Navigation / Route related question
    if any(w in t for w in ("route", "navigation", "nav", "map", "directions", "வழி", "ரூட்", "நேவிகேஷன்", "மேப்", "ராस्ता", "దారి", "റൂട്ട്")):
        if order:
            if lang == "ta-IN":
                reply = f"நேவிகேஷன் வழித்தடம் தயாராக உள்ளது. அடுத்த வாடிக்கையாளர் {order.customer_name}, முகவரி: {order.delivery_address}. நேரம்: {order.eta}. நேவிகேஷன் திரை தொடங்குகிறது."
            elif lang == "hi-IN":
                reply = f"नेविगेशन रूट तैयार है. अगले ग्राहक {order.customer_name}, पता: {order.delivery_address}. समय: {order.eta}. नेविगेशन शुरू हो रहा है."
            elif lang == "te-IN":
                reply = f"నావిగేషన్ సిద్ధంగా ఉంది. తర్వాతి కస్టమర్ {order.customer_name}, చిరునామా: {order.delivery_address}. నావిగేషన్ ప్రారంభమవుతోంది."
            elif lang == "ml-IN":
                reply = f"നാവിഗേഷൻ തയ്യാറാണ്. അടുത്ത കസ്റ്റമർ {order.customer_name}, വിലാസം: {order.delivery_address}. നാവിഗേഷൻ സ്ക്രീൻ തുറക്കുന്നു."
            else:
                reply = f"Smart navigation is active for next stop: {order.customer_name} at {order.delivery_address}. Estimated arrival: {order.eta}. Starting navigation."
            return {
                "current_order": order,
                "reply_text": reply,
                "action_type": "START_NAV",
                "data": {"order_id": order.id, "address": order.delivery_address, "lat": order.lat, "lng": order.lng}
            }
        else:
            return {"reply_text": "அனைத்து டெலிவரிகளும் முடிந்துவிட்டன. புதிய ஆர்டர்கள் ஏதுமில்லை.", "action_type": "INFO"}

    # 2. Check Delivery Policy RAG SOPs
    policy_matches = rag_engine.search_policies(transcription, top_k=1)
    if policy_matches and any(w in t for w in ("gate", "code", "door", "customer", "package", "damaged", "wait", "call", "கேட்", "கதவு", "பார்சல்", "போன்")):
        top = policy_matches[0]
        if lang == "ta-IN":
            reply = f"நிறுவன விதிகளின்படி ({top['title']}): {top['content']}"
        elif lang == "hi-IN":
            reply = f"डिलीवरी पॉलिसी के अनुसार ({top['title']}): {top['content']}"
        else:
            reply = f"According to {top['title']}: {top['content']}"
        return {"reply_text": reply, "action_type": "RAG_INFO", "data": {"policy": top}}

    # 3. Next customer / delivery question
    if any(w in t for w in ("who", "next", "customer", "அடுத்த", "யாரு", "கஸ்டமர்", "ஆர்டர்", "order", "stop")):
        if order:
            if lang == "ta-IN":
                reply = f"உங்கள் அடுத்த டெலிவரி {order.customer_name}. முகவரி: {order.delivery_address}. நேரம் {order.eta}."
            elif lang == "hi-IN":
                reply = f"आपकी अगली डिलीवरी {order.customer_name} है. पता: {order.delivery_address}."
            else:
                reply = f"Your next delivery is for {order.customer_name} at {order.delivery_address}. ETA {order.eta}."
            return {"current_order": order, "reply_text": reply, "action_type": "INFO"}

    # 4. General Conversational / Greetings / Help
    if lang == "ta-IN":
        reply = "நான் உங்கள் டெலிவரி கோபைலட்! நீங்கள் 'அடுத்த டெலிவரி', 'ரூட் நேவிகேஷன்', 'கஸ்டமருக்கு கால் பண்ணு', 'பார்சல் ஸ்கேன் பண்ணு', அல்லது 'இன்றைய வருமானம்' என்று கேட்கலாம்."
    elif lang == "hi-IN":
        reply = "मैं आपका डिलीवरी कोपायलट हूँ! आप 'अगली डिलीवरी', 'रूट नेविगेशन', 'कस्टमर को कॉल करो', 'पार्सल स्कैन', या 'आज की कमाई' पूछ सकते हैं."
    elif lang == "te-IN":
        reply = "నేను మీ డెలివరీ కోపైలట్! మీరు 'తదుపరి డెలివరీ', 'రూట్ నావిగేషన్', 'కాల్ చేయి', లేదా 'సంపాదన' అని అడగవచ్చు."
    elif lang == "ml-IN":
        reply = "ഞാൻ നിങ്ങളുടെ ഡെലിവറി കോപൈലറ്റ്! 'അടുത്ത ഡെലിവറി', 'റൂട്ട് നാവിഗേഷൻ', 'കസ്റ്റമറെ വിളിക്കൂ' എന്ന് ചോദിക്കാം."
    else:
        reply = "I am your Delivery Copilot! You can ask for 'next delivery', 'route navigation', 'call customer', 'scan parcel', or 'today's earnings'."

    return {"reply_text": reply, "action_type": "INFO"}

def route_from_planner(state: CopilotState):
    plan = state.get("plan", [])
    if plan and plan[0] in {"delivery_node", "navigation_node", "communication_node", 
                            "scanner_node", "safety_node", "rag_policy_node", "reporting_node", "conversational_node"}:
        return plan[0]
    return "conversational_node"

# Build LangGraph
graph = StateGraph(CopilotState)
graph.add_node("intent_node", intent_node)
graph.add_node("planner_node", planner_node)
graph.add_node("delivery_node", delivery_node)
graph.add_node("navigation_node", navigation_node)
graph.add_node("communication_node", communication_node)
graph.add_node("scanner_node", scanner_node)
graph.add_node("safety_node", safety_node)
graph.add_node("rag_policy_node", rag_policy_node)
graph.add_node("reporting_node", reporting_node)
graph.add_node("conversational_node", conversational_node)

graph.set_entry_point("intent_node")
graph.add_edge("intent_node", "planner_node")
graph.add_conditional_edges("planner_node", route_from_planner)
graph.add_edge("delivery_node", END)
graph.add_edge("navigation_node", END)
graph.add_edge("communication_node", END)
graph.add_edge("scanner_node", END)
graph.add_edge("safety_node", END)
graph.add_edge("rag_policy_node", END)
graph.add_edge("reporting_node", END)
graph.add_edge("conversational_node", END)

copilot_graph = graph.compile()
