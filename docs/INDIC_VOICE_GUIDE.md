# Indic Voice Assistant & Phonetics Guide

Delivery Copilot supports natural voice interaction across 5 languages:
- **தமிழ் (Tamil - `ta-IN`)**
- **हिन्दी (Hindi - `hi-IN`)**
- **తెలుగు (Telugu - `te-IN`)**
- **മലയാളം (Malayalam - `ml-IN`)**
- **English (India - `en-IN`)**

---

## 1. Supported Voice Commands by Language

### 🇮🇳 தமிழ் (Tamil)
| Category | Voice Command (Native Script) | Tanglish Transliteration | Action / Agent |
|---|---|---|---|
| **Next Delivery** | "அடுத்த டெலிவரி என்ன?" | "Adutha delivery enna?" | Displays & speaks next customer address |
| **Call Customer** | "கஸ்டமருக்கு கால் பண்ணு" | "Customer ku call pannu" | Dials customer via masked proxy |
| **Reroute Traffic** | "டிராஃபிக் அதிகமா இருக்கு, புது ரூட் காட்டு" | "Traffic romba irukku pudhu route kaattu" | Computes alternate low-congestion route |
| **Delivered** | "டெலிவரி முடிஞ்சிடுச்சு" | "Delivery mudinjidhu" | Marks order as delivered, updates ₹65 payout |
| **Scan Parcel** | "பார்சல் ஸ்கேன் பண்ணு" | "Parcel scan pannu" | Opens camera scanner screen |
| **Daily Earnings** | "இன்னைக்கு எவ்வளவு சம்பாதித்தேன்?" | "Innaiku evalo sambadhichen?" | Reports today's completed drops & INR earnings |
| **Safety / SOS** | "வண்டி பழுது, ஹெல்ப் வேணும்" | "Vandi breakdown help venum" | Activates emergency roadside assistance |

### 🇮🇳 हिन्दी (Hindi)
| Category | Voice Command (Devanagari) | Hinglish Transliteration | Action / Agent |
|---|---|---|---|
| **Next Delivery** | "अगली डिलीवरी क्या है?" | "Agli delivery kya hai?" | Fetches next stop |
| **Call Customer** | "ग्राहक को कॉल करो" | "Customer ko call karo" | Telephony dispatch |
| **Reroute Traffic** | "ट्रैफिक ज्यादा है, नया रूट बदलो" | "Traffic zyada hai naya route badlo" | Reroutes delivery vehicle |
| **Delivered** | "डिलीवरी पूरी हो गई" | "Delivery complete ho gayi" | Confirms delivery completion |
| **Daily Earnings** | "आज की कमाई कितनी है?" | "Aaj ki kamai kitni hai?" | Returns today's payout in ₹ |

### 🇮🇳 తెలుగు (Telugu)
| Category | Voice Command (Telugu Script) | Transliteration |
|---|---|---|
| **Next Delivery** | "తదుపరి డెலிவரி ఏమిటి?" | "Thadupari delivery emiti?" |
| **Call Customer** | "కస్టమర్‌కు కాల్ చేయండి" | "Customer ku call cheyandi" |
| **Delivered** | "డెలివరీ పూర్తయింది" | "Delivery aipoindi" |

### 🇮🇳 മലയാളം (Malayalam)
| Category | Voice Command (Malayalam Script) | Transliteration |
|---|---|---|
| **Next Delivery** | "അടുത്ത ഡെലിവറി ഏതാണ്?" | "Adutha delivery ethaanu?" |
| **Call Customer** | "കസ്റ്റമറെ വിളിക്കൂ" | "Customer-e vilikku" |
| **Delivered** | "ഡെലിവറി പൂർത്തിയായി" | "Delivery kazhinju" |

---

## 2. Speech Synthesis Configuration
The Web Speech API speech synthesis dynamically loads localized voices:
- Android: `Google தமிழ் (இந்தியா)`, `Google हिन्दी`, `Google English (India)`
- Windows: `Microsoft Valluvar (Tamil)`, `Microsoft Kalpana (Hindi)`, `Microsoft Ravi (English India)`
- Fallback: Auto-adapts to closest matching BCP-47 voice tag without crashing.
