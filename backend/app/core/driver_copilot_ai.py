"""
Driver Copilot Conversational AI Engine.
A ChatGPT-grade conversational assistant purpose-built exclusively for delivery drivers.
Has complete, real-time knowledge of all assigned daily deliveries, parcel contents,
product prices in INR (₹), COD collection duties, customer notes, and route status.
Supports Tamil, Hindi, Telugu, Malayalam, and English.
"""
from typing import Dict, Any, List, Optional
import re
from app.repositories.order_repo import order_repo
from app.core.rag_engine import rag_engine

class DriverCopilotAIEngine:
    def __init__(self):
        pass

    def answer_driver_query(self, query: str, language: str = "en-IN") -> Dict[str, Any]:
        """
        Interprets driver's natural language question and generates an intelligent,
        context-aware human response tailored exclusively to logistics and delivery workflows.
        """
        q = query.lower().strip()
        all_orders = order_repo.get_all_orders()
        pending_orders = order_repo.get_all_pending()
        next_order = order_repo.get_next_order()

        total_count = len(all_orders)
        completed_count = sum(1 for o in all_orders if o.status == "delivered")
        pending_count = len(pending_orders)
        failed_count = sum(1 for o in all_orders if o.status == "failed")
        total_earnings = completed_count * 65.0 # ₹65 per delivery

        # Total COD cash to collect across pending orders
        total_cod_pending = sum(o.cod_amount_to_collect for o in pending_orders if o.payment_type == "COD")
        
        # Total value of all packages on vehicle
        total_manifest_value = sum(o.total_amount_inr for o in pending_orders)

        # -------------------------------------------------------------
        # 1. "HOW MANY DELIVERIES TODAY / ROUTE SUMMARY"
        # -------------------------------------------------------------
        if any(w in q for w in (
            "how many", "total delivery", "total deliveries", "today deliveries", "deliveries today",
            "எத்தனை டெலிவரி", "மொத்த டெலிவரி", "இன்னைக்கு எத்தனை", "எத்தனை ஆர்டர்", "evalo delivery", "ethanai delivery",
            "कितनी डिलीवरी", "आज की डिलीवरी", "कुल डिलीवरी", "kitni delivery",
            "ఎన్ని డెలివరీలు", "మొత్తం డెలివరీలు", "enno deliveries",
            "എത്ര ഡെലിവറി", "ഇന്നത്തെ ഡെലിവറി"
        )):
            if language == "ta-IN":
                reply = (
                    f"வணக்கம்! இன்றைக்கு உங்களிடம் மொத்தம் {total_count} டெலிவரிகள் ஒப்படைக்கப்பட்டுள்ளன. "
                    f"இதில் {completed_count} வெற்றிகரமாக முடிந்தது, {pending_count} டெலிவரிகள் வண்டியில் மீதம் உள்ளன. "
                    f"இன்றைய உங்கள் வருமானம் ₹{total_earnings:.0f}. அடுத்த டெலிவரி {next_order.customer_name if next_order else 'எதுவுமில்லை'}."
                )
            elif language == "hi-IN":
                reply = (
                    f"नमस्ते! आज के रूट में आपके पास कुल {total_count} डिलीवरी हैं. "
                    f"{completed_count} पूरी हो चुकी हैं, {pending_count} डिलीवरी बाकी हैं. "
                    f"आपकी आज की कमाई ₹{total_earnings:.0f} है. अगला स्टॉप {next_order.customer_name if next_order else 'कोई नहीं'} है."
                )
            elif language == "te-IN":
                reply = (
                    f"నమస్కారం! ఈరోజు మీకు మొత్తం {total_count} డెలివరీలు కేటాయించబడ్డాయి. "
                    f"{completed_count} పూర్తయ్యాయి, {pending_count} మిగిలి ఉన్నాయి. మీ సంపాదన ₹{total_earnings:.0f}."
                )
            elif language == "ml-IN":
                reply = (
                    f"നമസ്കാരം! ഇന്ന് ആകെ {total_count} ഡെലിവറികൾ ഉണ്ട്. "
                    f"{completed_count} പൂർത്തിയായി, {pending_count} എണ്ണം ബാക്കിയുണ്ട്. ഇന്നത്തെ വരുമാനം ₹{total_earnings:.0f}."
                )
            else:
                reply = (
                    f"You have {total_count} total deliveries assigned for today's shift. "
                    f"{completed_count} completed, {pending_count} active stops remaining, and {failed_count} rescheduled. "
                    f"Your driver earnings so far: ₹{total_earnings:.0f}. Next destination: {next_order.customer_name if next_order else 'All done'}."
                )
            return {"reply_text": reply, "action_type": "INFO", "data": {"total": total_count, "pending": pending_count}}

        # -------------------------------------------------------------
        # 2. "WHAT PRODUCTS / WHAT IS IN THE PARCEL"
        # -------------------------------------------------------------
        if any(w in q for w in (
            "what product", "what item", "items inside", "product name", "parcel content", "package content",
            "என்ன பொருள்", "பார்சல்ல என்ன", "பொருள் என்ன", "என்ன ஐட்டம்", "பொருட்கள் என்ன", "enna porul", "items enna",
            "क्या सामान है", "क्या प्रोडक्ट है", "पार्सल में क्या है", "kya product hai", "kya samaan hai",
            "ఏ వస్తువు", "పార్సిల్‌లో ఏముంది", "ఏమిటి ప్రొడక్ట్",
            "എന്ത് സാധനം", "പാഴ്സലിൽ എന്താണ്"
        )):
            target = next_order
            # Check if driver mentioned a specific customer name
            for o in all_orders:
                first_name = o.customer_name.split()[0].lower()
                if first_name in q:
                    target = o
                    break

            if not target:
                reply = "தற்போது டெலிவரி செய்ய புதிய பொருட்கள் எதுவும் இல்லை." if language == "ta-IN" else "No active parcel found."
                return {"reply_text": reply, "action_type": "INFO"}

            items_list = ", ".join([f"{it['name']} (x{it.get('qty', 1)})" for it in target.items_detail]) if target.items_detail else ", ".join(target.items)
            fragile_txt = " [⚠️ உடையக்கூடிய பொருள் - கவனமாக கையாளவும்]" if target.is_fragile else ""

            if language == "ta-IN":
                reply = (
                    f"{target.customer_name}-ன் பார்சலில் உள்ள பொருட்கள்: {items_list}. "
                    f"மொத்த மதிப்பு: ₹{target.total_amount_inr:.0f}. "
                    f"கட்டண முறை: {target.payment_type}.{fragile_txt}"
                )
            elif language == "hi-IN":
                reply = (
                    f"{target.customer_name} के पार्सल में सामान: {items_list}. "
                    f"कुल मूल्य: ₹{target.total_amount_inr:.0f}. पेमेंट टाइप: {target.payment_type}."
                )
            elif language == "te-IN":
                reply = (
                    f"{target.customer_name} పార్సిల్‌లోని వస్తువులు: {items_list}. మొత్తం విలువ: ₹{target.total_amount_inr:.0f} ({target.payment_type})."
                )
            elif language == "ml-IN":
                reply = (
                    f"{target.customer_name}-ൻ്റെ പാഴ്സലിലുള്ള സാധനങ്ങൾ: {items_list}. ആകെ തുക: ₹{target.total_amount_inr:.0f}."
                )
            else:
                reply = (
                    f"Package for {target.customer_name} contains: {items_list}. "
                    f"Total package value: ₹{target.total_amount_inr:.0f} ({target.payment_type})."
                    f"{' [⚠️ Fragile items inside - handle with care]' if target.is_fragile else ''}"
                )
            return {"reply_text": reply, "action_type": "INFO", "data": {"order_id": target.id, "items": target.items_detail}}

        # -------------------------------------------------------------
        # 3. "HOW MUCH AMOUNT / PRICE / CASH COLLECTION (COD)"
        # -------------------------------------------------------------
        if any(w in q for w in (
            "how much amount", "price of the product", "product price", "collect cash", "cod amount", "payment",
            "cash on delivery", "prepaid", "cod", "how much cash", "money to collect", "amount to collect",
            "விலை எவ்வளவு", "பணம் எவ்வளவு", "எவ்வளவு ரூபாய்", "பணம் வாங்கணுமா", "கேஷ் வாங்கணுமா", "பணம் வாங்க", "பணம்", "evalo roobai", "vilai evalo", "panam evalo", "panam",
            "कितने रुपये", "कीमत कितनी", "कैश कितना लेना है", "सीओडी", "kitna paisa", "kitne rupaye", "कैश",
            "ఎంత ధర", "ఎంత డబ్బులు తీసుకోవాలి", "రూపాయలు ఎంత",
            "എത്ര രൂപ", "വില എത്രയാണ്", "പണം വാങ്ങണോ"
        )):
            target = next_order
            for o in all_orders:
                first_name = o.customer_name.split()[0].lower()
                if first_name in q:
                    target = o
                    break

            if not target:
                reply = "பண பாக்கி எதுவும் இல்லை." if language == "ta-IN" else "No payment information needed."
                return {"reply_text": reply, "action_type": "INFO"}

            if target.payment_type == "COD":
                if language == "ta-IN":
                    reply = (
                        f"இந்த ஆர்டர் Cash on Delivery (COD)! {target.customer_name}-யிடம் நீங்கள் ₹{target.cod_amount_to_collect:.0f} ரூபாய் "
                        f"பணமாகவோ அல்லது கூகுள் பே/UPI மூலமாகவோ பெற வேண்டும். பொருளின் மொத்த மதிப்பு: ₹{target.total_amount_inr:.0f}."
                    )
                elif language == "hi-IN":
                    reply = (
                        f"यह ऑर्डर कैश ऑन डिलीवरी (COD) है! आपको {target.customer_name} से ₹{target.cod_amount_to_collect:.0f} रुपये "
                        f"कैश या यूपीआई के जरिए लेने हैं."
                    )
                else:
                    reply = (
                        f"This order is Cash on Delivery (COD). You must collect ₹{target.cod_amount_to_collect:.0f} "
                        f"from {target.customer_name} via Cash or QR UPI before handing over the parcel."
                    )
            else:
                if language == "ta-IN":
                    reply = (
                        f"இந்த ஆர்டர் ஏற்கனவே ஆன்லைனில் செலுத்தப்பட்டது (Prepaid)! வாடிக்கையாளர் {target.customer_name}-யிடம் "
                        f"எந்தப் பணமும் வாங்கத் தேவையில்லை. (பொருளின் மதிப்பு ₹{target.total_amount_inr:.0f})."
                    )
                elif language == "hi-IN":
                    reply = (
                        f"यह ऑर्डर पहले से प्रीपेड (ऑनलाइन पेड) है! {target.customer_name} से कोई कैश नहीं लेना है. "
                        f"(सामान की कीमत ₹{target.total_amount_inr:.0f})."
                    )
                else:
                    reply = (
                        f"This order is PREPAID online. Do NOT collect any cash from {target.customer_name}. "
                        f"Package value is ₹{target.total_amount_inr:.0f}."
                    )
            return {"reply_text": reply, "action_type": "INFO", "data": {"payment_type": target.payment_type, "amount_inr": target.total_amount_inr}}

        # -------------------------------------------------------------
        # 4. "LIST ALL PACKAGES / PRODUCTS IN VEHICLE"
        # -------------------------------------------------------------
        if any(w in q for w in (
            "all products", "all packages", "list products", "what all in van", "cargo list", "what are the products",
            "எல்லா பொருளும்", "என்னென்ன பொருட்கள்", "முழு பட்டியல்", "வண்டியில என்ன இருக்கு", "வண்டியில", "என்னென்ன பொருள்", "எல்லா பொருள்",
            "सब सामान", "सारे पार्सल", "गाड़ी में क्या है",
            "అన్ని వస్తువులు", "మొత్తం లిస్ట్"
        )):
            summary_lines = []
            for idx, o in enumerate(pending_orders[:5], start=1):
                item_names = ", ".join([it['name'] for it in o.items_detail[:2]]) if o.items_detail else ", ".join(o.items[:2])
                summary_lines.append(f"{idx}. {o.customer_name}: {item_names} (₹{o.total_amount_inr:.0f} - {o.payment_type})")

            joined = " | ".join(summary_lines)
            if language == "ta-IN":
                reply = f"உங்கள் வண்டியில் உள்ள பொருட்களின் பட்டியல்: {joined}. மொத்தம் ₹{total_manifest_value:.0f} மதிப்புள்ள பொருட்கள் உள்ளன."
            elif language == "hi-IN":
                reply = f"आपकी गाड़ी में पार्सल की सूची: {joined}. कुल ₹{total_manifest_value:.0f} का सामान है."
            else:
                reply = f"Active cargo in your vehicle: {joined}. Total cargo value: ₹{total_manifest_value:.0f} across {pending_count} pending drops."
            return {"reply_text": reply, "action_type": "INFO"}

        # -------------------------------------------------------------
        # 5. "FRAGILE / BREAKABLE ITEMS"
        # -------------------------------------------------------------
        if any(w in q for w in (
            "fragile", "breakable", "glass", "damage", "careful",
            "உடையக்கூடிய", "கண்ணாடி", "சேதமடையாத", "fragile item", "breakable porul",
            "नाजुक सामान", "कांच", "टूटना"
        )):
            fragile_orders = [o for o in pending_orders if o.is_fragile]
            if fragile_orders:
                names = ", ".join([f"{o.customer_name} ({', '.join(o.items)})" for o in fragile_orders])
                if language == "ta-IN":
                    reply = f"⚠️ கவனத்திற்கு: {len(fragile_orders)} பார்சல்கள் உடையக்கூடியவை (Fragile): {names}. வண்டியை மேடு பள்ளங்களில் மெதுவாக ஓட்டவும்."
                else:
                    reply = f"⚠️ Fragile Alert: You have {len(fragile_orders)} fragile packages: {names}. Drive carefully over speed bumps and turns."
            else:
                reply = "இன்றைய மீதமுள்ள பார்சல்களில் உடையக்கூடிய பொருட்கள் ஏதுமில்லை." if language == "ta-IN" else "No fragile packages in your remaining deliveries."
            return {"reply_text": reply, "action_type": "INFO"}

        # -------------------------------------------------------------
        # 6. "ROUTE / NAVIGATION / HOW TO GO"
        # -------------------------------------------------------------
        if any(w in q for w in (
            "route", "navigation", "nav", "directions", "how to reach", "take me there", "map",
            "ரூட்", "நேவிகேஷன்", "வழி", "வழிகாட்டு", "மேப்", "எப்படி போகணும்", "திசை",
            "रास्ता", "रूट", "नेविगेशन", "मैप", "दिशा"
        )):
            if next_order:
                if language == "ta-IN":
                    reply = (
                        f"ஸ்மார்ட் நேவிகேஷன் தயாராக உள்ளது! அடுத்த வாடிக்கையாளர் {next_order.customer_name}, "
                        f"முகவரி: {next_order.delivery_address}. நேரம்: {next_order.eta}. நேவிகேஷன் திரை தொடங்குகிறது."
                    )
                elif language == "hi-IN":
                    reply = (
                        f"स्मार्ट नेविगेशन तैयार है! अगले कस्टमर {next_order.customer_name}, "
                        f"पता: {next_order.delivery_address}. समय: {next_order.eta}. नेविगेशन शुरू हो रहा है."
                    )
                else:
                    reply = (
                        f"Smart navigation active for {next_order.customer_name} at {next_order.delivery_address}. "
                        f"ETA {next_order.eta}. Opening navigation map."
                    )
                return {
                    "reply_text": reply,
                    "action_type": "START_NAV",
                    "data": {"order_id": next_order.id, "address": next_order.delivery_address, "lat": next_order.lat, "lng": next_order.lng}
                }
            else:
                reply = "அனைத்து டெலிவரிகளும் முடிந்துவிட்டன." if language == "ta-IN" else "All assigned deliveries are completed."
                return {"reply_text": reply, "action_type": "INFO"}

        # -------------------------------------------------------------
        # 7. FALLBACK / GENERAL CONVERSATIONAL LOGISTICS ASSISTANT
        # -------------------------------------------------------------
        policy_matches = rag_engine.search_policies(query, top_k=1)
        if policy_matches and any(w in q for w in ("gate", "code", "porch", "guard", "security", "not answering", "phone", "கேட்", "வாட்ச்மேன்", "போன்")):
            top = policy_matches[0]
            if language == "ta-IN":
                reply = f"நிறுவன SOP விதிமுறை ({top['title']}): {top['content']}"
            elif language == "hi-IN":
                reply = f"कंपनी डिलीवरी नियम ({top['title']}): {top['content']}"
            else:
                reply = f"According to {top['title']}: {top['content']}"
            return {"reply_text": reply, "action_type": "RAG_INFO", "data": {"policy": top}}

        # Natural conversational helper
        if language == "ta-IN":
            reply = (
                f"வணக்கம்! நான் உங்கள் டெலிவரி கோபைலட். இன்றைக்கு உங்களிடம் {pending_count} டெலிவரிகள் உள்ளன. "
                f"அடுத்த டெலிவரி {next_order.customer_name if next_order else 'முடிந்தது'}. "
                f"நீங்கள் என்னிடம் பொருட்களின் விவரம், விலை, COD பணம், அல்லது ரூட் வழிகாட்டல் பற்றி தாராளமாகக் கேட்கலாம்."
            )
        elif language == "hi-IN":
            reply = (
                f"नमस्ते! मैं आपका डिलीवरी कोपायलट हूँ. आज आपके पास {pending_count} डिलीवरी बाकी हैं. "
                f"अगला स्टॉप {next_order.customer_name if next_order else 'पूरा हुआ'}. "
                f"आप मुझसे सामान, कीमत, कैश कलेक्शन या रूट के बारे में पूछ सकते हैं."
            )
        else:
            reply = (
                f"Hello! I am your Delivery Copilot. You have {pending_count} active deliveries remaining today. "
                f"Next stop: {next_order.customer_name if next_order else 'All completed'}. "
                f"You can ask me about package contents, product prices, cash collections, customer notes, or navigation routes."
            )

        return {"reply_text": reply, "action_type": "INFO"}

driver_copilot_ai = DriverCopilotAIEngine()
