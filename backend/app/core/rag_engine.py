import re
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from app.models.orm_models import PolicyDocumentModel

class DeliveryRAGEngine:
    """
    Retrieval-Augmented Generation (RAG) Engine for delivery drivers.
    Answers driver questions regarding company SOPs, gate codes, parking rules,
    damaged packages, return procedures, and emergency safety guidelines.
    """
    def __init__(self):
        # In-memory document cache for instant low-latency voice responses
        self.knowledge_base = [
            {
                "category": "GATED_COMMUNITY",
                "title": "Gated Community Access Policy",
                "keywords": "gate code, complex, buzzer, security guard, enter",
                "content": "For gated communities, check the order notes for the access code. If no code is present, buzz the resident via callbox or present your delivery badge to the gate guard. If access fails after 5 minutes, call the customer."
            },
            {
                "category": "CUSTOMER_NOT_AVAILABLE",
                "title": "Customer Not Answering / Missing Recipient",
                "keywords": "customer not answering, not home, missing, door, unanswered, phone",
                "content": "Standard SOP: 1) Ring bell and wait 90 seconds. 2) Attempt 2 phone calls via copilot. 3) If no signature is required and a weather-protected safe place exists (porch/behind pillar), deliver and photograph. 4) If signature required or unsafe, mark as 'Delivery Attempted' and retain package for re-delivery."
            },
            {
                "category": "DAMAGED_FRAGILE",
                "title": "Damaged or Leaking Parcel SOP",
                "keywords": "damaged, broken, leaking, crushed, torn, wet",
                "content": "Do NOT deliver damaged or leaking packages to customers. Take a photo of the barcode and damage through the app, mark as 'Damaged in Transit', and return parcel to the logistics dispatch hub at shift end."
            },
            {
                "category": "SAFETY_PROTOCOL",
                "title": "Driver Safety and Vehicle Breakdown",
                "keywords": "accident, emergency, flat tire, breakdown, police, injury, rain, hazard",
                "content": "Driver safety is top priority. If involved in an accident or vehicle breakdown: 1) Turn on hazard lights and move to a safe spot. 2) Call emergency services (911/112) if injuries exist. 3) Trigger Copilot Emergency Mode to alert dispatch to reroute remaining parcels to a backup courier."
            },
            {
                "category": "PROOF_OF_DELIVERY",
                "title": "Proof of Delivery (POD) Guidelines",
                "keywords": "pod, proof, photo, picture, signature, qr, barcode",
                "content": "Every completed delivery requires proof: either a verified package QR/barcode scan, a recipient signature for high-value orders, or a clear photo showing the house number and placed parcel."
            }
        ]

    def search_policies(self, query: str, top_k: int = 2) -> List[Dict[str, Any]]:
        query_terms = set(re.findall(r"\w+", query.lower()))
        results = []

        for doc in self.knowledge_base:
            doc_terms = set(re.findall(r"\w+", (doc["title"] + " " + doc["keywords"] + " " + doc["content"]).lower()))
            overlap = len(query_terms.intersection(doc_terms))
            
            # Simple term-frequency heuristic scoring
            if overlap > 0:
                score = overlap / (len(query_terms) + 1.0)
                results.append((score, doc))

        results.sort(key=lambda x: x[0], reverse=True)
        return [doc for _, doc in results[:top_k]]

    def answer_query(self, query: str) -> str:
        matches = self.search_policies(query, top_k=1)
        if matches:
            top_doc = matches[0]
            return f"According to {top_doc['title']}: {top_doc['content']}"
        return "I couldn't find a specific delivery policy for that. When in doubt, ensure your safety and contact dispatch."

rag_engine = DeliveryRAGEngine()
