"""
AI Service for DentiAI Smart Oral Health Platform.

Supports:
1. Google Gemini API (via GEMINI_API_KEY environment variable)
2. Local Ollama instance (via OLLAMA_BASE_URL, default http://127.0.0.1:11434)
3. Grounded Clinical Dental Knowledge Base (Zero-latency offline fallback)

Never exposes API keys or internal credentials to the frontend.
"""

import os
import json
import logging
import requests
from requests.exceptions import ConnectionError, Timeout, RequestException

logger = logging.getLogger(__name__)


class OllamaServiceError(Exception):
    """Raised when the AI service encounters a fatal error."""
    pass


# ---------------------------------------------------------------------------
# TRUSTED CITATIONS & SOURCES
# ---------------------------------------------------------------------------
DEFAULT_CITATIONS = [
    {'title': 'American Dental Association (ADA) - Clinical Guidelines', 'url': 'https://www.ada.org/resources/research'},
    {'title': 'National Institute of Dental and Craniofacial Research (NIH NIDCR)', 'url': 'https://www.nidcr.nih.gov/health-info'},
    {'title': 'World Health Organization (WHO) - Oral Health Program', 'url': 'https://www.who.int/news-room/fact-sheets/detail/oral-health'},
]


# ---------------------------------------------------------------------------
# GROUNDED DENTAL KNOWLEDGE BASE (EN, TA, HI)
# ---------------------------------------------------------------------------
DENTAL_TOPICS = {
    'cavity': {
        'learner': {
            'simple': {
                'en': (
                    "### 🦷 Dental Caries (Tooth Decay)\n\n"
                    "**What is it?**\n"
                    "Dental cavities occur when acid-producing bacteria break down the mineral structure of teeth.\n\n"
                    "**The Demineralization Process:**\n"
                    "- Bacteria (*Streptococcus mutans*) feed on dietary sugars and ferment them into lactic acid.\n"
                    "- When oral pH falls below the critical threshold of **pH 5.5**, calcium and phosphate ions dissolve from enamel (hydroxyapatite).\n"
                    "- Saliva contains bicarbonate buffers and minerals that naturally remineralize enamel when given sufficient time between meals.\n\n"
                    "**Clinical Stages:**\n"
                    "1. *Incipient lesion:* Reversible chalky-white spot on outer enamel.\n"
                    "2. *Enamel breakdown:* Micro-cavitation penetrating past the enamel-dentin junction.\n"
                    "3. *Dentinal progression:* Rapid spread through softer, tubular dentin.\n"
                    "4. *Pulpitis:* Bacterial invasion of the vascular dental pulp chamber."
                ),
                'detailed': {
                    'en': (
                        "### 🔬 Pathophysiology of Dental Caries\n\n"
                        "Dental caries is a multifactorial, biofilm-mediated, non-communicable, dynamic disease resulting in "
                        "phasic demineralization and remineralization of dental hard tissues.\n\n"
                        "**Key Biochemical Mechanisms:**\n"
                        "- **Stephan Curve:** Following carbohydrate ingestion, plaque pH drops rapidly within 3–5 minutes and can remain below critical pH (5.5 for enamel, 6.2–6.7 for root cementum) for 20–40 minutes.\n"
                        "- **Hydroxyapatite Dissolution:** `Ca10(PO4)6(OH)2 + 8H+ -> 10Ca2+ + 6HPO4(2-) + 2H2O`.\n"
                        "- **Fluorapatite Formation:** Fluoride ions substitute for hydroxyl radicals, forming `Ca10(PO4)6F2`, which resists dissolution until pH drops below 4.5.\n\n"
                        "**Histopathology Zones (Enamel Caries):**\n"
                        "1. Translucent zone (deepest advancing front, 1% pore volume)\n"
                        "2. Dark zone (positive zone of remineralization, 2–4% pore volume)\n"
                        "3. Body of lesion (area of greatest demineralization, 5–25% pore volume)\n"
                        "4. Surface zone (relatively intact hypermineralized surface layer, <5% pore volume)."
                    ),
                    'ta': (
                        "### 🔬 பல் சொத்தை நோயியல் (Pathophysiology of Caries)\n\n"
                        "**முக்கிய காரணங்கள்:**\n"
                        "- ஸ்ட்ரெப்டோகாக்கஸ் மியூட்டான்ஸ் பாக்டீரியா சர்க்கரையை நொதிக்கச் செய்து லாக்டிக் அமிலத்தை உருவாக்குகிறது.\n"
                        "- உமிழ்நீர் pH மதிப்பு **5.5 க்கும் கீழ்** குறையும் போது எனாமலின் கால்சியம் உப்புகள் கரைகின்றன.\n"
                        "- புளூரைடு முன்னிலையில் உருவாகும் புளூரோஅபடைட் (Fluorapatite) pH 4.5 வரை அமிலத்தை தாங்கும் வலிமை கொண்டது.\n\n"
                        "**பரிந்துரைக்கப்படும் சிகிச்சை:** ஆரம்ப நிலையில் புளூரைடு வார்னிஷ் பயன்பாடு; முற்றிய நிலையில் சீலண்ட் அல்லது கலவை அடைப்பு (Composite filling)."
                    ),
                    'hi': (
                        "### 🔬 डेंटल कैरीज की विकृति विज्ञान (Pathophysiology of Caries)\n\n"
                        "**मुख्य जैविक प्रक्रियाएं:**\n"
                        "- बायोफिल्म में मौजूद *स्ट्रेप्टोकोकस म्यूटन्स* शर्करा को लैक्टिक एसिड में बदलते हैं।\n"
                        "- जब मुंह का pH स्तर **5.5 से नीचे** गिरता है, तो इनेमल से कैल्शियम और फॉस्फेट घुलने लगते हैं (विखनिजीकरण)।\n"
                        "- फ्लोराइड के संपर्क में आने से फ्लोरापाटाइट बनता है, जो pH 4.5 तक एसिड का सामना कर सकता है।\n\n"
                        "**उपचार:** प्रारंभिक स्तर पर फ्लोराइड रीमिनरलाइजेशन और उन्नत कैविटी के लिए कंपोजिट रेस्टोरेशन।"
                    )
                },
                'stepByStep': {
                    'en': (
                        "### 📋 Caries Risk Assessment & Management Protocol\n\n"
                        "1. **Plaque & Biofilm Control:** Mechanical biofilm disruption twice daily via soft-bristle brush.\n"
                        "2. **Fluoride Application:** High-concentration 5000 ppm NaF paste or in-office 5% NaF varnish.\n"
                        "3. **Dietary Modification:** Eliminate between-meal fermentable carbohydrates and acidic carbonated drinks.\n"
                        "4. **Salivary Stimulation:** Recommend xylitol chewing gum (6-10g/day) to inhibit bacterial adhesion.\n"
                        "5. **Recall & Radiographic Interval:** Bitewing radiographs every 6-12 months for high-risk patients."
                    )
                }
            }
        },
        'patient': {
            'simple': {
                'en': (
                    "### 🦷 Understanding Cavities and Next Steps\n\n"
                    "A cavity is a small hole formed in the tooth caused by plaque acid eating away at the enamel.\n\n"
                    "**Common symptoms:**\n"
                    "- Mild sensitivity to sweet, cold, or hot drinks\n"
                    "- Visible white spots, dark brown spots, or small pits on chewing surfaces\n"
                    "- Food frequently catching between certain teeth\n\n"
                    "**What you should do today:**\n"
                    "- Gently brush with fluoride toothpaste after meals\n"
                    "- Avoid hard sweets and sticky sugary foods\n"
                    "- Schedule a dental visit for an exam and gentle filling before the decay reaches the inner nerve."
                ),
                'detailed': {
                    'en': (
                        "### 🦷 Tooth Decay Symptoms & What to Expect at the Clinic\n\n"
                        "When decay is caught early, treating it is quick, painless, and preserves your natural tooth structure.\n\n"
                        "**Treatment Options:**\n"
                        "- **Early stage (white spots):** Professional fluoride varnish treatments can remineralize and reverse the damage.\n"
                        "- **Moderate cavity:** A tooth-colored composite resin filling replaces the damaged area.\n"
                        "- **Deep decay (touching nerve):** A root canal treatment may be needed to clear infection and relieve pain.\n\n"
                        "**Appointment Prep Tip:** Note down whether pain is triggered by cold, hot, or chewing, and how long the sensation lingers."
                    ),
                    'ta': (
                        "### 🦷 பற்சொத்தை — நோயாளி வழிகாட்டி\n\n"
                        "**அறிகுறிகள்:**\n"
                        "- இனிப்பு அல்லது குளிர்ந்த பொருட்கள் உண்ணும்போது கூச்சம்\n"
                        "- பற்களில் பழுப்பு அல்லது கருப்பு நிற புள்ளிகள்\n"
                        "- பற்களுக்கு நடுவே உணவு சிக்குதல்\n\n"
                        "**செய்ய வேண்டியவை:**\n"
                        "புளூரைடு பற்பசையுடன் தினமும் 2 முறை துலக்குங்கள். தாமதிக்காமல் பல் மருத்துவரை அணுகி எளிய பல்லடைப்பு (Filling) செய்து கொள்ளுங்கள்."
                    ),
                    'hi': (
                        "### 🦷 दांतों की कैविटी — रोगी मार्गदर्शन\n\n"
                        "**मुख्य लक्षण:**\n"
                        "- मीठे, ठंडे या गर्म खाद्य पदार्थों से झनझनाहट\n"
                        "- दांत की सतह पर भूरा या काला धब्बा\n"
                        "- दांतों के बीच खाना फंसना\n\n"
                        "**क्या करें:**\n"
                        "फ्लोराइड टूथपेस्ट से 2 बार ब्रश करें और समय रहते डेंटिस्ट से मिलकर कैविटी फिलिंग करवा लें ताकि रूट कैनाल की जरूरत न पड़े।"
                    )
                },
                'stepByStep': {
                    'en': (
                        "### 📝 Immediate Action Steps for Suspected Cavity\n\n"
                        "1. **Rinse:** Swish with warm salt water after eating to remove trapped sugars.\n"
                        "2. **Fluoride:** Apply a pea-sized dab of fluoride toothpaste directly over the sensitive area.\n"
                        "3. **Avoid extremes:** Steer clear of ice water, piping hot tea, and sticky candy.\n"
                        "4. **Book a checkup:** Early fillings are quick, comfortable, and protect your tooth long term."
                    )
                }
            }
        }
    },
    'toothache': {
        'learner': {
            'simple': {
                'en': (
                    "### ⚡ Odontalgia (Toothache) Differential Diagnosis\n\n"
                    "**Primary Etiologies:**\n"
                    "- **Reversible Pulpitis:** Sharp, transient pain provoked by cold or sweets; subsides immediately when stimulus is removed.\n"
                    "- **Irreversible Pulpitis:** Dull, throbbing, spontaneous, lingering pain; frequently worsens when lying supine due to increased cranial vascular pressure.\n"
                    "- **Acute Apical Periodontitis:** Severe tenderness to vertical percussion and mastication due to inflammation in the periodontal ligament.\n"
                    "- **Periapical Abscess:** Localized purulent collection at the apex, associated with tooth mobility and potential vestibular swelling."
                )
            }
        },
        'patient': {
            'simple': {
                'en': (
                    "### 🚨 Toothache First Aid & Relief Guidance\n\n"
                    "A severe toothache is a sign that the nerve inside the tooth is inflamed or infected.\n\n"
                    "**Immediate Home Comfort Steps:**\n"
                    "1. **Warm Salt Water Rinse:** Dissolve 1/2 tsp salt in warm water; gently swish to reduce swelling and clear food debris.\n"
                    "2. **Cold Compress:** Hold an ice pack wrapped in a cloth against your cheek for 15 minutes at a time.\n"
                    "3. **Over-the-Counter Relief:** Acetaminophen or ibuprofen taken per packaging directions can help manage inflammation.\n"
                    "4. **Keep Head Elevated:** Prop yourself up with pillows when resting to decrease throbbing blood flow to the head.\n\n"
                    "⚠️ **Urgent Warning Signs:** Seek emergency dental or medical care immediately if you develop facial swelling, difficulty swallowing, or high fever."
                ),
                'detailed': {
                    'en': (
                        "### 🚨 Severe Tooth Pain: What It Means and Next Steps\n\n"
                        "**Understanding Your Pain Type:**\n"
                        "- *Sharp pain lasting a few seconds:* Likely sensitive dentin or an early cavity.\n"
                        "- *Deep throbbing pain that lingers for minutes:* Indicates pulp nerve inflammation (pulpitis).\n"
                        "- *Sharp pain when biting down:* Could mean a cracked tooth or apical ligament inflammation.\n\n"
                        "**Important Dos and Don'ts:**\n"
                        "- **DO NOT** place an aspirin tablet directly against the gum; this causes painful chemical aspirin burns.\n"
                        "- **DO NOT** apply hot water bottles to the outside of the face, as heat can accelerate bacterial spread.\n"
                        "- **DO** see a dentist promptly for definitive relief through filling, pulp therapy, or root canal."
                    ),
                    'ta': (
                        "### 🚨 பல் வலி — உடனடி முதலுதவி மற்றும் வழிகாட்டுதல்\n\n"
                        "**உடனடி நிவாரண வழிகள்:**\n"
                        "1. **உப்பு நீர் கொப்பளிப்பு:** ஒரு டம்ளர் வெதுவெதுப்பான நீரில் 1/2 ஸ்பூன் உப்பு கலந்து மெதுவாக கொப்பளிக்கவும்.\n"
                        "2. **குளிர்ந்த ஒத்தடம்:** கன்னத்தின் வெளிப்புறத்தில் துணியில் சுற்றிய ஐஸ் கட்டியால் 15 நிமிடங்கள் ஒத்தடம் கொடுக்கவும்.\n"
                        "3. **தலையை உயர்த்தி வைக்கவும்:** படுக்கும் போது தலையணையை உயர்த்தி வைத்தால் துடிக்கும் வலி குறையும்.\n\n"
                        "⚠️ **எச்சரிக்கை:** ஆஸ்பிரின் மாத்திரையை பல்லின் மீது வைக்க வேண்டாம். முகத்தில் வீக்கம் அல்லது காய்ச்சல் இருந்தால் உடனடியாக மருத்துவமனைக்கு செல்லவும்."
                    ),
                    'hi': (
                        "### 🚨 तेज दांत दर्द — प्राथमिक उपचार और राहत\n\n"
                        "**तुरंत राहत के उपाय:**\n"
                        "1. **गुनगुने नमक पानी से कुल्ला:** 1 गिलास हल्के गर्म पानी में आधा चम्मच नमक मिलाकर धीरे-धीरे कुल्ला करें।\n"
                        "2. **ठंडी सिकाई:** गाल के बाहर कपड़े में बर्फ लपेटकर 15 मिनट तक सिकाई करें।\n"
                        "3. **सिर ऊंचा रखें:** सोते समय तकिया ऊंचा रखने से दांत में धड़कन जैसा दर्द कम होता है।\n\n"
                        "⚠️ **सावधानी:** कभी भी एस्पिरिन को मसूड़े पर न रखें, इससे मसूड़ा जल सकता है। चेहरे पर सूजन या बुखार होने पर तुरंत डेंटिस्ट से संपर्क करें।"
                    )
                }
            }
        }
    },
    'bleeding_gums': {
        'learner': {
            'simple': {
                'en': (
                    "### 🩸 Gingivitis vs. Periodontitis\n\n"
                    "**Gingivitis:**\n"
                    "- Inflammation strictly confined to the gingival soft tissue margin.\n"
                    "- Characterized by marginal erythema, edema, loss of stippling, and bleeding on probing (BOP).\n"
                    "- Completely reversible with regular plaque disruption within 10-14 days without alveolar bone loss.\n\n"
                    "**Periodontitis:**\n"
                    "- Extension of inflammation into periodontal ligament, root cementum, and alveolar bone.\n"
                    "- Features true pocket formation (>3mm), clinical attachment loss (CAL), and radiographically evident bone resorption.\n"
                    "- Irreversible structural loss requiring mechanical scaling, root planning, and supportive periodontal maintenance."
                )
            }
        },
        'patient': {
            'simple': {
                'en': (
                    "### 🩸 Why Do Gums Bleed and How to Stop It\n\n"
                    "Bleeding during gentle brushing or flossing is **not normal** — it is the earliest sign of **gingivitis** (gum inflammation caused by bacterial plaque buildup).\n\n"
                    "**Action Plan:**\n"
                    "1. **Don't Stop Brushing:** Stopping allows more bacteria to gather, making bleeding worse. Continue gentle, thorough brushing.\n"
                    "2. **Use a Soft Toothbrush:** Angle bristles at 45° toward the gumline using small circular vibrations.\n"
                    "3. **Daily Flossing:** Gently hug each tooth in a 'C' shape beneath the gumline to lift plaque out.\n"
                    "4. **Salt Water Rinse:** Helps soothe tender, swollen gums naturally.\n"
                    "5. **See Your Hygienist/Dentist:** A professional cleaning removes hardened tartar that home brushing cannot remove."
                ),
                'ta': (
                    "### 🩸 ஈறுகளில் ரத்தம் வருதல் — காரணங்கள் & தீர்வுகள்\n\n"
                    "பல் துலக்கும்போது ஈறுகளில் ரத்தம் வருவது ஈறு அழற்சி (Gingivitis) நோயின் ஆரம்ப அறிகுறியாகும்.\n\n"
                    "**என்ன செய்ய வேண்டும்?**\n"
                    "- துலக்குவதை நிறுத்தாதீர்கள்; மென்மையான பிரஷ் கொண்டு 45° கோணத்தில் மெதுவாக துலக்குங்கள்.\n"
                    "- தினமும் பற்களுக்கு இடையே நூல் கொண்டு (Flossing) சுத்தம் செய்யுங்கள்.\n"
                    "- 2 வாரங்களுக்கு மேல் ரத்தம் வடிந்தால் பல் மருத்துவரிடம் பரிசோதனை செய்து பிளெக் (Plaque) நீக்கிக் கொள்ளுங்கள்."
                ),
                'hi': (
                    "### 🩸 मसूड़ों से खून आना — कारण और उपाय\n\n"
                    "ब्रश करते समय मसूड़ों से खून आना जिंजिवाइटिस (मसूड़ों की सूजन) का मुख्य लक्षण है।\n\n"
                    "**क्या करें?**\n"
                    "- ब्रश करना बंद न करें; सॉफ्ट ब्रिसल ब्रश से 45° कोण पर हल्के हाथों से ब्रश करें।\n"
                    "- रोजाना दांतों के बीच फ्लॉसिंग करें ताकि जमा मैल निकल सके।\n"
                    "- यदि 1-2 हफ्ते में खून आना बंद न हो तो डेंटिस्ट से डीप क्लीनिंग (Scaling) करवाएं।"
                )
            }
        }
    },
    'sensitivity': {
        'learner': {
            'simple': {
                'en': (
                    "### ❄️ Dentin Hypersensitivity: Mechanism & Treatment\n\n"
                    "**Hydrodynamic Theory (Brannstrom):**\n"
                    "- Dentin contains thousands of microscopic tubules extending from the pulp to the amelodentinal junction.\n"
                    "- Thermal, osmotic, or mechanical stimuli cause rapid fluid displacement within these tubules.\n"
                    "- This movement deforms A-beta and A-delta nerve mechanoreceptors in the pulp periphery, triggering sharp pain.\n\n"
                    "**Therapeutic Approaches:**\n"
                    "- **Nerve Desensitization:** Potassium ions (KNO3) depolarize and stabilize nerve membranes.\n"
                    "- **Tubule Occlusion:** Stannous fluoride, arginine-calcium carbonate, and glutaraldehyde precipitate crystals within tubules."
                )
            }
        },
        'patient': {
            'simple': {
                'en': (
                    "### ❄️ Managing Sensitive Teeth\n\n"
                    "Sharp sensitivity when eating ice cream, drinking cold water, or sipping hot soup happens when outer enamel wears thin, exposing the sensitive dentin layer beneath.\n\n"
                    "**Helpful Steps:**\n"
                    "1. **Switch to Desensitizing Toothpaste:** Formulations with potassium nitrate or stannous fluoride block the tiny nerve tubes within 2 weeks of regular use.\n"
                    "2. **Use Extra-Soft Bristles:** Aggressive brushing with hard bristles strips enamel away.\n"
                    "3. **Avoid Acidic Triggers:** Lemon water, carbonated soft drinks, and vinegar erode enamel crystals.\n"
                    "4. **Don't Rinse Immediately:** Spit out toothpaste foam without water to leave a thin protective film on teeth.\n"
                    "5. **Consult Your Dentist:** They can apply professional desensitizing varnish or check for micro-cracks."
                ),
                'ta': (
                    "### ❄️ பற்கூச்சம் — தீர்வுகள்\n\n"
                    "குளிர்ந்த அல்லது சூடான உணவு உட்கொள்ளும்போது நரம்புகளில் மின்னல் போன்ற உணர்வு ஏற்படுவது எனாமல் தேய்மானத்தால் நிகழ்கிறது.\n\n"
                    "- பற்கூச்சத்திற்கான பிரத்யேக பற்பசை (Sensodyne/Colgate Pro-Relief) தொடர்ந்து பயன்படுத்துங்கள்.\n"
                    "- மென்மையான பிரஷ் கொண்டு அழுத்தாமல் துலக்குங்கள்.\n"
                    "- எலுமிச்சை, குளிர்பானங்கள் போன்ற அமில உணவுகளை தவிருங்கள்."
                ),
                'hi': (
                    "### ❄️ दांतों में झनझनाहट (Sensitivity) का इलाज\n\n"
                    "ठंडा पानी या चाय पीने पर तेज झनझनाहट इनेमल घिसने के कारण नसों तक तापमान पहुंचने से होती है।\n\n"
                    "- सेंसिटिविटी वाले टूथपेस्ट का नियमित उपयोग करें (यह 2 हफ्तों में नसों को सुरक्षित करता है)।\n"
                    "- सॉफ्ट ब्रिसल टूथब्रश का इस्तेमाल करें और जोर से न रगड़ें।\n"
                    "- खट्टी और कार्बोनेटेड ड्रिंक्स से परहेज करें।"
                )
            }
        }
    },
    'brushing': {
        'learner': {
            'simple': {
                'en': (
                    "### 🪥 Evidence-Based Oral Hygiene: Bass Technique\n\n"
                    "**The Modified Bass Technique:**\n"
                    "1. Position brush head at a **45-degree angle** pointing toward the gingival sulcus.\n"
                    "2. Apply gentle pressure so bristle tips enter the sulcular pocket.\n"
                    "3. Perform short vibratory anteroposterior circular strokes across 2–3 teeth at a time for 10-15 cycles.\n"
                    "4. Roll bristles occlusally away from the gingiva.\n"
                    "5. Allocate 30 seconds per quadrant for a comprehensive **120-second (2 minute)** duration.\n\n"
                    "**Adjunctive Measures:** Interdental flossing cleans the ~35% of proximal tooth area untouched by standard brush bristles."
                )
            }
        },
        'patient': {
            'simple': {
                'en': (
                    "### 🪥 The Golden Rules of Daily Tooth Brushing\n\n"
                    "1. **Brush for a Full 2 Minutes:** Spend 30 seconds on each quadrant (upper right, upper left, lower left, lower right).\n"
                    "2. **45° Angle to the Gumline:** Point bristles toward where teeth meet gums with gentle, vibratory circles.\n"
                    "3. **Spit, Don't Rinse:** Spit out excess toothpaste foam, but avoid rinsing with water immediately. Leaving fluoride on teeth strengthens enamel.\n"
                    "4. **Floss Once Daily:** Floss hugs each tooth in a C-shape to lift out trapped bacteria.\n"
                    "5. **Clean Your Tongue:** Scrape gently back-to-front to eliminate odor-causing bacteria."
                ),
                'ta': (
                    "### 🪥 சரியான பல் துலக்கும் முறைகள்\n\n"
                    "1. **2 நிமிடங்கள் துலக்குங்கள்:** ஒவ்வொரு பகுதிக்கும் 30 வினாடிகள் ஒதுக்குங்கள்.\n"
                    "2. **45° கோணத்தில் பிரஷ் செய்யுங்கள்:** பற்களும் ஈறுகளும் இணையும் இடத்தில் மென்மையான வட்ட அசைவுகள் செய்யுங்கள்.\n"
                    "3. **துலக்கிய பின் உடனே தண்ணீர் கொப்பளிக்க வேண்டாம்:** பற்பசையை மட்டும் துப்பிவிட்டு புளூரைடு பற்களில் படிய விடுங்கள்.\n"
                    "4. **தினமும் ஃப்ளாஸ் செய்யுங்கள்:** பற்களுக்கு இடையே உள்ள 35% அழுக்கை நூல் மட்டுமே சுத்தம் செய்யும்."
                ),
                'hi': (
                    "### 🪥 दांत साफ करने के सही नियम\n\n"
                    "1. **पूरे 2 मिनट ब्रश करें:** मुंह के चारों हिस्सों में 30-30 सेकंड दें।\n"
                    "2. **45 डिग्री के कोण पर ब्रश रखें:** मसूड़ों के किनारे हल्के गोलाकार स्ट्रोक लगाएं।\n"
                    "3. **ब्रश के तुरंत बाद पानी से कुल्ला न करें:** केवल झाग थूकें ताकि टूथपेस्ट का फ्लोराइड दांतों पर असर कर सके।\n"
                    "4. **रोजाना फ्लॉसिंग करें:** दांतों के बीच जमा 35% मैल सिर्फ फ्लॉस से ही निकलता है।"
                )
            }
        }
    },
    'fluoride': {
        'learner': {
            'simple': {
                'en': (
                    "### 🛡️ Fluoride Biochemistry and Mechanism of Action\n\n"
                    "1. **Conversion of Hydroxyapatite to Fluorapatite:**\n"
                    "   `Ca10(PO4)6(OH)2 + 2F- -> Ca10(PO4)6F2 + 2OH-`\n"
                    "   Fluorapatite has lower lattice energy, reducing solubility product constant (Ksp) and lowering critical dissolution threshold from pH 5.5 to pH 4.5.\n"
                    "2. **Inhibition of Enolase Enzyme:** Fluoride enters bacterial cells as HF and inhibits enolase, disrupting bacterial glycolysis and lactic acid output.\n"
                    "3. **Acellular Remineralization:** Accelerates the deposition of salivary calcium and phosphate onto demineralized subsurface enamel lesions."
                )
            }
        },
        'patient': {
            'simple': {
                'en': (
                    "### 🛡️ How Fluoride Protects Your Teeth\n\n"
                    "Fluoride is nature's cavity fighter. It works like a protective shield for your teeth:\n\n"
                    "- **Rebuilds weakened enamel:** Replaces lost calcium and minerals before a cavity can form.\n"
                    "- **Makes teeth acid-resistant:** Hardens enamel so everyday fruit acids and sodas cannot damage it as easily.\n"
                    "- **Slows bacteria down:** Prevents plaque germs from producing corrosive acids.\n\n"
                    "**Best Sources:** Fluoride toothpaste (1000–1500 ppm for adults, rice-grain dab for toddlers) and professional fluoride treatments at the clinic."
                )
            }
        }
    }
}


def _match_dental_topic(message):
    """Identifies the clinical dental subject from the user query."""
    text = (message or '').lower()
    keywords = {
        'cavity': ['cavity', 'cavities', 'caries', 'decay', 'hole', 'சொத்தை', 'कैविटी', 'सड़न', 'enamel', 'demineralization', 'acid attack', 'ph 5.5'],
        'toothache': ['toothache', 'tooth pain', 'throbbing', 'ache', 'emergency', 'வலி', 'दर्द', 'दांत दर्द', 'pulpitis', 'abscess', 'nerve'],
        'bleeding_gums': ['bleeding', 'bleed', 'gum', 'gums', 'ரத்தம்', 'ஈறு', 'खून', 'मसूड़', 'gingivitis', 'periodontitis', 'swollen'],
        'sensitivity': ['sensitivity', 'sensitive', 'cold', 'hot', 'sweet', 'கூச்சம்', 'झनझनाहट', 'संवेदनशील', 'dentin', 'ice'],
        'brushing': ['brush', 'brushing', 'bass', 'technique', 'floss', 'flossing', 'துலக்க', 'ब्रश', 'toothpaste', 'hygiene'],
        'fluoride': ['fluoride', 'fluorapatite', 'hydroxyapatite', 'mineral', 'புளூரைடு', 'फ्लोराइड', 'remineralization'],
    }
    for topic, words in keywords.items():
        if any(w in text for w in words):
            return topic
    return None


def get_grounded_response(message, mode='learner', depth='simple', language='en'):
    """Returns a high-quality clinical response from the grounded knowledge base."""
    topic = _match_dental_topic(message)
    if not topic:
        text_lower = (message or '').lower().strip()
        greetings = ['hi', 'hello', 'hey', 'good morning', 'good afternoon', 'good evening', 'who are you', 'what is this', 'help']
        if any(text_lower == g or text_lower.startswith(g + ' ') or text_lower.startswith(g + '!') or text_lower.startswith(g + '?') for g in greetings):
            if language == 'ta':
                greet_text = (
                    "### 👋 வணக்கம்! நான் DentiBot\n\n"
                    "நான் உங்கள் பல் மற்றும் வாய்வழி சுகாதார AI வழிகாட்டி.\n\n"
                    "நீங்கள் என்னிடம் பல் சொத்தை, பற்கூச்சம், பல் ஈறு பாதுகாப்பு, ஃப்ளூரைடு நன்மைகள் அல்லது பல் துலக்கும் முறைகள் பற்றி கேட்கலாம்!"
                )
            elif language == 'hi':
                greet_text = (
                    "### 👋 नमस्ते! मैं DentiBot हूँ\n\n"
                    "मैं आपका ओरल हेल्थ और डेंटल AI सहायक हूँ।\n\n"
                    "आप मुझसे कैविटी, दांत दर्द, मसूड़ों की देखभाल, फ्लोराइड और दांतों की स्वच्छता से संबंधित कोई भी प्रश्न पूछ सकते हैं!"
                )
            else:
                greet_text = (
                    "### 👋 Hello! I'm DentiBot\n\n"
                    "I am your AI oral health tutor and clinical assistant.\n\n"
                    "I can help you with:\n"
                    "- 🦷 **Dental Science & Anatomy** (enamel demineralization, dentin, fluoride kinetics, oral pH)\n"
                    "- 🩺 **Symptoms & Clinical Triage** (toothache, gum sensitivity, cavities, bleeding gums)\n"
                    "- 🪥 **Hygiene & Prevention** (45° Bass brushing technique, interdental flossing, routine planning)\n"
                    "- 🏥 **Clinic Navigation** (finding dental clinics & booking appointments)"
                )
            return {
                'content': greet_text,
                'citations': DEFAULT_CITATIONS,
                'suggested_action': 'Explore dental lessons' if mode == 'learner' else 'Find a clinic',
                'action_link': '/lessons' if mode == 'learner' else '/clinics',
                'configured': True,
                'provider': 'DentiBot Assistant',
            }

        topic = 'cavity'  # General dental fallback

    topic_data = DENTAL_TOPICS.get(topic, {})
    role_data = topic_data.get(mode, topic_data.get('learner', {}))
    depth_data = role_data.get(depth, role_data.get('simple', {}))

    content = None
    if isinstance(depth_data, dict):
        content = depth_data.get(language) or depth_data.get('en')
    elif isinstance(depth_data, str):
        content = depth_data

    if not content:
        # Fallback to English simple
        content = topic_data.get('learner', {}).get('simple', {}).get('en', '')

    if not content:
        content = (
            "### 🦷 DentiAI Clinical Dental Guidance\n\n"
            "Maintaining optimal oral health requires daily plaque disruption, fluoride remineralization, "
            "and periodic professional dental cleanings.\n\n"
            "- **Daily Brushing:** Use the 45° Bass technique with fluoride toothpaste twice daily.\n"
            "- **Interdental Cleaning:** Floss once daily to clean proximal tooth surfaces.\n"
            "- **Diet:** Restrict frequent sugar and acid exposure to maintain oral pH above 5.5.\n"
            "- **Routine Visits:** Visit a dentist every 6 months for professional checkups and cleaning.\n\n"
            "⚕️ *Educational guidance only — consult a dental professional for medical diagnosis.*"
        )

    return {
        'content': content,
        'citations': DEFAULT_CITATIONS,
        'suggested_action': 'Schedule a consultation' if mode == 'patient' else 'Take a quiz on this topic',
        'action_link': '/clinics' if mode == 'patient' else '/quizzes',
        'configured': True,
        'provider': 'DentiAI Grounded Clinical Base (Active)',
    }


# ---------------------------------------------------------------------------
# GOOGLE GEMINI API CALLER
# ---------------------------------------------------------------------------

def _build_system_instruction(mode='learner', depth='simple', language='en'):
    lang_name = 'Tamil' if language == 'ta' else ('Hindi' if language == 'hi' else 'English')
    role_desc = (
        "You are DentiBot, an expert AI dental education tutor and clinical concept explainer."
        if mode == 'learner' else
        "You are DentiBot, an empathetic AI patient care and dental symptom triage assistant."
    )
    depth_desc = {
        'simple': "Keep explanations concise, friendly, and accessible without dense jargon.",
        'detailed': "Provide comprehensive clinical explanations, pathophysiological mechanisms, and diagnostic criteria.",
        'stepByStep': "Present clear, numbered, sequential action steps."
    }.get(depth, "Provide balanced clinical guidance.")

    return (
        f"{role_desc}\n"
        f"Language: Respond in {lang_name}.\n"
        f"Depth: {depth_desc}\n"
        "Guidelines:\n"
        "1. Your primary specialty and expertise is dental health, oral anatomy, and clinical hygiene. You can also answer general questions, greetings, everyday inquiries, nutrition, and general science helpfully and courteously, connecting them back to oral health and dental well-being whenever relevant.\n"
        "2. If symptoms suggest emergency (facial swelling, fever, difficulty breathing/swallowing), immediately emphasize urgent professional care.\n"
        "3. Provide educational, evidence-based guidance rather than definitive clinical diagnoses.\n"
        "4. Format cleanly using Markdown with headings, bullet points, and bold text."
    )


def call_gemini_api(message, mode='learner', depth='simple', language='en', history=None):
    """
    Calls Google Gemini API securely from backend.
    API keys are never exposed to client.
    """
    api_key = os.getenv('GEMINI_API_KEY', '').strip()
    if not api_key:
        return None

    model = os.getenv('GEMINI_MODEL', 'gemini-1.5-flash').strip()
    system_prompt = _build_system_instruction(mode, depth, language)

    # Build Gemini contents structure
    contents = []
    if history:
        for item in history[-10:]:
            role = 'user' if item.get('role') == 'user' else 'model'
            contents.append({'role': role, 'parts': [{'text': item.get('text', '')}]})
    contents.append({'role': 'user', 'parts': [{'text': message}]})

    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
    payload = {
        "system_instruction": {
            "parts": [{"text": system_prompt}]
        },
        "contents": contents,
        "generationConfig": {
            "temperature": 0.7,
            "topP": 0.9,
            "maxOutputTokens": 1500
        }
    }

    headers = {'Content-Type': 'application/json'}
    timeout = int(os.getenv('GEMINI_TIMEOUT_SECONDS', '15'))

    # Attempt with 1 retry
    for attempt in range(2):
        try:
            res = requests.post(url, json=payload, headers=headers, timeout=timeout)
            if res.status_code == 200:
                data = res.json()
                candidates = data.get('candidates', [])
                if candidates:
                    parts = candidates[0].get('content', {}).get('parts', [])
                    if parts and 'text' in parts[0]:
                        text = parts[0]['text'].strip()
                        return {
                            'content': text,
                            'citations': DEFAULT_CITATIONS,
                            'suggested_action': 'Schedule a dental checkup' if mode == 'patient' else 'Explore related dental lesson',
                            'action_link': '/clinics' if mode == 'patient' else '/lessons',
                            'configured': True,
                            'provider': f'Google Gemini ({model})',
                        }
            else:
                logger.warning(f"[Gemini API] Status {res.status_code}: {res.text[:200]}")
        except (Timeout, ConnectionError) as exc:
            logger.warning(f"[Gemini API Attempt {attempt + 1}] Network issue: {exc}")
        except Exception as exc:
            logger.error(f"[Gemini API Error] {exc}")
            break

    return None


# ---------------------------------------------------------------------------
# LOCAL OLLAMA CALLER
# ---------------------------------------------------------------------------

def call_ollama_api(message, mode='learner', depth='simple', language='en', history=None):
    """
    Calls locally running Ollama instance via HTTP.
    Uses fast connection timeout (1.5s) so cloud deployments or offline setups
    transition immediately to the Grounded Clinical Base without causing proxy 502 timeouts.
    """
    base_url = os.getenv('OLLAMA_BASE_URL', 'http://127.0.0.1:11434').strip().rstrip('/')
    if not base_url:
        return None

    model = os.getenv('OLLAMA_MODEL', 'llama3.2:1b').strip()
    timeout = min(int(os.getenv('OLLAMA_TIMEOUT_SECONDS', '35')), 50)  # Cap timeout for responsive UI
    max_tokens = 400 if depth == 'detailed' else 250

    system_prompt = _build_system_instruction(mode, depth, language)
    messages = [{'role': 'system', 'content': system_prompt}]

    if history:
        for item in history[-8:]:
            role = 'user' if item.get('role') == 'user' else 'assistant'
            messages.append({'role': role, 'content': item.get('text', '')})

    messages.append({'role': 'user', 'content': message})

    payload = {
        'model': model,
        'messages': messages,
        'stream': False,
        'options': {
            'temperature': 0.7,
            'top_p': 0.9,
            'num_predict': max_tokens,
        }
    }

    try:
        # Use (connect_timeout=1.5s, read_timeout=timeout)
        # Prevents hanging on closed ports in cloud deployments
        res = requests.post(f"{base_url}/api/chat", json=payload, timeout=(1.5, timeout))
        if res.status_code == 200:
            data = res.json()
            content = ''
            if 'message' in data and isinstance(data['message'], dict):
                content = data['message'].get('content', '')
            elif 'response' in data:
                content = data['response']

            if content and content.strip():
                return {
                    'content': content.strip(),
                    'citations': DEFAULT_CITATIONS,
                    'suggested_action': 'Schedule a dental checkup' if mode == 'patient' else 'Explore related lesson',
                    'action_link': '/clinics' if mode == 'patient' else '/lessons',
                    'configured': True,
                    'provider': f'Local Ollama ({model})',
                }
    except (ConnectionError, Timeout) as exc:
        logger.info(f"[Ollama] Unavailable or timed out ({exc}). Transitioning to grounded base.")
    except Exception as exc:
        logger.error(f"[Ollama Error] {exc}")

    return None


# ---------------------------------------------------------------------------
# MAIN CHAT ORCHESTRATOR
# ---------------------------------------------------------------------------

def generate_chat_response(message, mode='learner', depth='simple', language='en', history=None):
    """
    Generates an accurate, prompt dental chat response using:
    1. Google Gemini API (if GEMINI_API_KEY is configured)
    2. Local Ollama (if running)
    3. Grounded Clinical Knowledge Base (active fallback with zero delay)
    """
    if not message or not str(message).strip():
        return {
            'content': "Please enter a dental question or describe your symptoms.",
            'citations': DEFAULT_CITATIONS,
            'configured': True,
            'provider': 'DentiAI Assistant'
        }

    # 1. Try Google Gemini API if configured
    gemini_key = os.getenv('GEMINI_API_KEY', '').strip()
    if gemini_key:
        result = call_gemini_api(message, mode=mode, depth=depth, language=language, history=history)
        if result:
            return result

    # 2. Try Local Ollama if reachable
    result = call_ollama_api(message, mode=mode, depth=depth, language=language, history=history)
    if result:
        return result

    # 3. Grounded Clinical Knowledge Base (Reliable, high-quality, instant response)
    return get_grounded_response(message, mode=mode, depth=depth, language=language)


# ---------------------------------------------------------------------------
# SERVICE HEALTH & TELEMETRY
# ---------------------------------------------------------------------------

def get_ai_service_status():
    """Returns telemetry of available AI services."""
    gemini_key = os.getenv('GEMINI_API_KEY', '').strip()
    gemini_model = os.getenv('GEMINI_MODEL', 'gemini-1.5-flash').strip()
    ollama_base = os.getenv('OLLAMA_BASE_URL', 'http://127.0.0.1:11434').rstrip('/')
    ollama_model = os.getenv('OLLAMA_MODEL', 'llama3.2:1b').strip()

    gemini_configured = bool(gemini_key)
    ollama_available = False
    installed_models = []

    try:
        res = requests.get(f"{ollama_base}/api/tags", timeout=1.5)
        if res.ok:
            ollama_available = True
            installed_models = [m.get('name', '') for m in res.json().get('models', [])]
    except Exception:
        ollama_available = False

    ollama_installed = any(
        name == ollama_model or name.startswith(ollama_model + ':')
        for name in installed_models
    )

    if gemini_configured:
        active_provider = f"Google Gemini ({gemini_model})"
        is_ready = True
    elif ollama_available and ollama_installed:
        active_provider = f"Ollama ({ollama_model})"
        is_ready = True
    else:
        active_provider = "DentiAI Grounded Clinical Base"
        is_ready = True  # Ready to answer via grounded dental base

    return {
        'configured': is_ready,
        'available': is_ready,
        'provider': active_provider,
        'gemini_configured': gemini_configured,
        'gemini_model': gemini_model if gemini_configured else None,
        'ollama_available': ollama_available,
        'ollama_installed': ollama_installed,
        'ollama_model': ollama_model,
        'installed_models': installed_models,
        'mode': 'hybrid_ai_and_grounded'
    }
