// Grounded Dental Clinical Knowledge Base with Multilingual Translations (EN, TA, HI)
// Trusted Sources: American Dental Association (ADA), World Health Organization (WHO),
// National Institute of Dental and Craniofacial Research (NIH NIDCR), American Academy of Pediatric Dentistry (AAPD)

export const trustedSources = [
  { name: 'American Dental Association (ADA) - Science & Clinical Guidelines', url: 'https://www.ada.org/resources/research' },
  { name: 'National Institute of Dental and Craniofacial Research (NIH NIDCR)', url: 'https://www.nidcr.nih.gov/health-info' },
  { name: 'World Health Organization (WHO) - Global Oral Health Status', url: 'https://www.who.int/news-room/fact-sheets/detail/oral-health' },
  { name: 'American Academy of Pediatric Dentistry (AAPD) Best Practices', url: 'https://www.aapd.org/research/oral-health-policies--recommendations/' }
];

export const dentalGlossary = [
  {
    term: 'Alveolar Bone',
    category: 'Anatomy',
    phonetic: '/ælˈviː.ə.lər boʊn/',
    definition: 'The thickened ridge of jawbone (maxilla and mandible) that contains the tooth sockets (alveoli) supporting natural teeth.',
    clinicalSignificance: 'Periodontitis triggers inflammatory cytokines that resorb this bone, causing irreversible tooth mobility if untreated.',
    ta: { term: 'தாடை எலும்பு (Alveolar Bone)', definition: 'பற்களைத் தாங்கிப் பிடிக்கும் தாடையின் எலும்பு பகுதி. ஈறு நோய் முதிர்ந்தால் இந்த எலும்பு சேதமடையும்.' },
    hi: { term: 'एल्वियोलर हड्डी (Alveolar Bone)', definition: 'जबड़े की हड्डी जो दांतों को उनके सॉकेट में मजबूती से सहारा देती है।' }
  },
  {
    term: 'Biofilm (Dental Plaque)',
    category: 'Etiology',
    phonetic: '/ˈbaɪ.oʊˌfɪlm/',
    definition: 'A sticky, colorless matrix of living bacteria, salivary glycoproteins, and extracellular polysaccharides adhering to tooth surfaces.',
    clinicalSignificance: 'Bacteria inside biofilm ferment dietary sugars into lactic acid within 20 minutes, dropping oral pH below 5.5.',
    ta: { term: 'பல் காரை / பாக்டீரியா படலம் (Biofilm)', definition: 'பற்களின் மேற்பரப்பில் படியும் நுண்ணுயிரி படலம். இதுவே பற்சொத்தை மற்றும் ஈறு வீக்கத்திற்கு முக்கிய காரணம்.' },
    hi: { term: 'डेंटल प्लाक / बायोफिल्म', definition: 'दांतों पर जमने वाली जीवाणुओं की एक चिपचिपी परत जो एसिड बनाकर इनेमल को नुकसान पहुंचाती है।' }
  },
  {
    term: 'Bruxism',
    category: 'Pathology',
    phonetic: '/ˈbrʌk.sɪ.zəm/',
    definition: 'Involuntary clenching or grinding of the teeth, typically occurring during sleep (sleep bruxism) or under emotional stress.',
    clinicalSignificance: 'Causes abnormal occlusal wear facets, fractured restorations, dentin hypersensitivity, and temporomandibular joint (TMJ) disorders.',
    ta: { term: 'பல் கடித்தல் (Bruxism)', definition: 'தூக்கத்திலோ அல்லது மன அழுத்தத்திலோ அறியாமல் பற்களை நறநறவென கடித்து தேய்க்கும் பழக்கம்.' },
    hi: { term: 'ब्रुक्सिज्म (दांत पीसना)', definition: 'नींद में या तनाव के कारण अनजाने में दांतों को आपस में भींचना या पीसना।' }
  },
  {
    term: 'Cementum',
    category: 'Anatomy',
    phonetic: '/sɪˈmɛn.təm/',
    definition: 'A specialized calcified substance covering the anatomical root of a tooth, anchoring periodontal ligament fibers.',
    clinicalSignificance: 'Softer than enamel; when gums recede, exposed cementum decays up to 3 times faster than coronal enamel.',
    ta: { term: 'சிமெண்டம் (Cementum)', definition: 'பல் வேரைப் பாதுகாக்கும் மெல்லிய கால்சியம் அடுக்கு. ஈறு இறங்கும்போது இது வெளிப்பட்டு எளிதில் சொத்தையாகும்.' },
    hi: { term: 'सीमेंटम (Cementum)', definition: 'दांत की जड़ को ढकने वाली सुरक्षात्मक परत, जो मसूड़े हटने पर संवेदनशील हो जाती है।' }
  },
  {
    term: 'Dentin',
    category: 'Anatomy',
    phonetic: '/ˈdɛn.tɪn/',
    definition: 'The calcified tissue underlying tooth enamel and cementum, penetrated by millions of microscopic dentinal tubules leading to the pulp.',
    clinicalSignificance: 'Fluid movement in open dentin tubules stimulates A-beta nerve fibers, causing sharp cold and sweet tooth sensitivity.',
    ta: { term: 'டென்டின் (Dentin)', definition: 'எனாமலுக்கு அடியில் உள்ள உணர்ச்சி நரம்புக் குழாய்களைக் கொண்ட எலும்பு போன்ற அடுக்கு.' },
    hi: { term: 'डेंटिन (Dentin)', definition: 'इनेमल के नीचे की परत, जिसमें सूक्ष्म नलिकाएं होती हैं जो ठंडे या गर्म से झनझनाहट पैदा करती हैं।' }
  },
  {
    term: 'Enamel',
    category: 'Anatomy',
    phonetic: '/ɪˈnæm.əl/',
    definition: 'The outer visible covering of the tooth crown, composed of 96% inorganic carbonated hydroxyapatite crystals.',
    clinicalSignificance: 'The hardest substance in the human body, but acellular and incapable of biological self-repair once decayed.',
    ta: { term: 'எனாமல் (Enamel)', definition: 'மனித உடலின் மிகவும் கடினமான மேல்புற பல் பாதுகாப்பு கவசம். இதில் ரத்த ஓட்டமோ செல்களோ இல்லை.' },
    hi: { term: 'इनेमल (Enamel)', definition: 'दांत का सबसे बाहरी और कठोर भाग, जो शरीर का सबसे मजबूत ऊतक है।' }
  },
  {
    term: 'Fluorapatite',
    category: 'Biochemistry',
    phonetic: '/ˌflʊər.əˈpæt.aɪt/',
    definition: 'A mineral compound formed when fluoride ions substitute for hydroxyl groups in natural enamel hydroxyapatite crystals.',
    clinicalSignificance: 'Significantly more acid-resistant than original hydroxyapatite, dissolving only at pH 4.5 compared to standard pH 5.5.',
    ta: { term: 'புளூரோஅபடைட் (Fluorapatite)', definition: 'புளூரைடு பற்களில் சேரும்போது உருவாகும் அமில எதிர்ப்புத் திறன் கொண்ட வலுவான தாதுக்கலவை.' },
    hi: { term: 'फ्लोरापाटाइट (Fluorapatite)', definition: 'फ्लोराइड के उपयोग से बनने वाला खनिज जो दांतों को एसिड हमलों से 10 गुना अधिक बचाता है।' }
  },
  {
    term: 'Gingivitis',
    category: 'Disease',
    phonetic: '/ˌdʒɪn.dʒɪˈvaɪ.tɪs/',
    definition: 'Mild, reversible inflammation of the gingiva (gums) caused by bacterial plaque accumulation along the gingival sulcus.',
    clinicalSignificance: 'Cardinally characterized by erythema, edema, and bleeding on probing/brushing. Reversible in 10-14 days with good hygiene.',
    ta: { term: 'ஈறு அழற்சி / ஈறு வீக்கம் (Gingivitis)', definition: 'பல் துலக்கும்போது ஈறுகளில் ரத்தம் வருதல் மற்றும் வீக்கம். ஆரம்ப நிலையில் இதை முழுமையாக குணப்படுத்த முடியும்.' },
    hi: { term: 'जिंजिवाइटिस (मसूड़ों की सूजन)', definition: 'मसूड़ों की शुरुआती सूजन जिसमें ब्रश करते समय खून आता है; उचित सफाई से यह ठीक हो जाता है।' }
  },
  {
    term: 'Periodontitis',
    category: 'Disease',
    phonetic: '/ˌpɛr.i.oʊˌdɒnˈtaɪ.tɪs/',
    definition: 'A serious gum infection that damages soft tissue and destroys the underlying bone that supports your teeth.',
    clinicalSignificance: 'Leading cause of tooth loss in adults; linked systemically to diabetes dysregulation and cardiovascular inflammation.',
    ta: { term: 'தீவிர ஈறு நோய் (Periodontitis)', definition: 'தாடை எலும்பை அழித்து பற்களை ஆட வைக்கும் முற்றிய ஈறு தொற்று நோய்.' },
    hi: { term: 'पायरिया / पीरियोडोंटाइटिस', definition: 'मसूड़ों और जबड़े की हड्डी का गंभीर संक्रमण जिससे दांत हिलने लगते हैं।' }
  },
  {
    term: 'Pulp Chamber',
    category: 'Anatomy',
    phonetic: '/pʌlp ˈtʃeɪm.bər/',
    definition: 'The innermost central cavity of a tooth housing living blood vessels, nerves, and lymphatic tissue.',
    clinicalSignificance: 'Bacterial invasion of the pulp causes irreversible pulpitis and severe throbbing pain, necessitating root canal therapy or extraction.',
    ta: { term: 'பல் கூழ் அறை (Pulp Chamber)', definition: 'பல்லின் மையத்தில் உள்ள ரத்த நாளங்கள் மற்றும் நரம்புகள் அடங்கிய உயிருள்ள பகுதி.' },
    hi: { term: 'पल्प चैंबर (दांत की नसें)', definition: 'दांत का सबसे भीतरी भाग जहां रक्त वाहिकाएं और नसें स्थित होती हैं।' }
  },
  {
    term: 'Xylitol',
    category: 'Prevention',
    phonetic: '/ˈzaɪ.lɪ.tɒl/',
    definition: 'A 5-carbon naturally occurring sugar alcohol that cavity-causing oral bacteria (Streptococcus mutans) ingest but cannot metabolize.',
    clinicalSignificance: 'Starves cariogenic bacteria, inhibits bacterial adherence, and promotes salivary remineralization.',
    ta: { term: 'சைலிட்டால் (Xylitol)', definition: 'பாக்டீரியாக்களால் செரிக்க முடியாத இயற்கை இனிப்பு பொருள்; சொத்தைப் பற்களைத் தடுக்கும் சுவிங்கம் போன்றவற்றில் பயன்படுகிறது.' },
    hi: { term: 'जाइलिटोल (Xylitol)', definition: 'एक प्राकृतिक शुगर अल्कोहल जो कैविटी पैदा करने वाले बैक्टीरिया को नष्ट करता है।' }
  }
];

export const dailyOralChallenges = [
  {
    id: 'c1',
    day: 1,
    title: '2-Minute Brushing Perfection',
    instruction: 'Brush for a full 120 seconds using the 45° Bass technique, allocating 30 seconds to each quadrant.',
    tip: 'Spit out toothpaste foam but DO NOT rinse with water immediately after brushing!',
    xp: 50,
    ta: { title: '2 நிமிட சரியான பல் துலக்கல்', instruction: '45 டிகிரி கோணத்தில் ஒவ்வொரு பகுதிக்கும் 30 வினாடிகள் வீதம் முழு 2 நிமிடங்கள் துலக்குங்கள்.', tip: 'துலக்கிய பின் உடனடியாக தண்ணீர் கொண்டு வாயைக் கொப்பளிக்க வேண்டாம்!' },
    hi: { title: '2 मिनट ब्रश करने की सही आदत', instruction: 'प्रत्येक चतुर्थांश में 30 सेकंड देते हुए पूरे 2 मिनट तक ब्रश करें।', tip: 'ब्रश करने के तुरंत बाद पानी से कुल्ला न करें ताकि फ्लोराइड इनेमल में समा सके!' }
  },
  {
    id: 'c2',
    day: 2,
    title: 'Interdental C-Shape Flossing',
    instruction: 'Curve dental floss into a "C" shape hugging each tooth surface and gently glide beneath the gumline.',
    tip: 'Flossing cleans the 35% of tooth surface area toothbrush bristles cannot reach.',
    xp: 50,
    ta: { title: 'பற்களுக்கு இடையே நூல் கொண்டு சுத்தம்', instruction: 'ஒவ்வொரு பல்லின் பக்கவாட்டிலும் சி-வடிவில் நூலை வளைத்து மென்மையாக சுத்தம் செய்யுங்கள்.', tip: 'பல் துலக்குதல் 65% பரப்பளவை மட்டுமே சுத்தம் செய்கிறது; மீதி 35% பிளாக்கை ஃப்ளாஸ் மட்டுமே நீக்கும்.' },
    hi: { title: 'दांतों के बीच फ्लॉसिंग (धागे से सफाई)', instruction: 'फ्लॉस को C-आकार में घुमाकर मसूड़ों के किनारे से जमा मैल साफ करें।', tip: 'फ्लॉसिंग दांतों के उस 35% हिस्से को साफ करता है जहां ब्रश नहीं पहुंच सकता।' }
  },
  {
    id: 'c3',
    day: 3,
    title: 'Tongue Cleaning & Hydration',
    instruction: 'Gently scrape your tongue from back to front 3 times to remove odor-causing volatile sulfur compounds.',
    tip: 'Drink at least 8 glasses of water today to support salivary buffering against acids.',
    xp: 50,
    ta: { title: 'நாக்கு சுத்தம் & குடிநீர் பழக்கம்', instruction: 'நாக்கின் பின்பகுதியிலிருந்து முன்பக்கமாக 3 முறை வழித்து துர்நாற்ற பாக்டீரியாக்களை அகற்றவும்.', tip: 'உமிழ்நீர் அமிலங்களை நடுநிலையாக்க இன்று குறைந்தது 8 டம்ளர் தண்ணீர் குடிக்கவும்.' },
    hi: { title: 'जीभ की सफाई और पर्याप्त पानी', instruction: 'जीभ क्लीनर से पीछे से आगे की ओर 3 बार साफ करें ताकि दुर्गंध पैदा करने वाले बैक्टीरिया हटें।', tip: 'लार का प्रवाह बनाए रखने के लिए आज पर्याप्त पानी पिएं।' }
  },
  {
    id: 'c4',
    day: 4,
    title: 'Sugar-Free Drink Swap',
    instruction: 'Replace all sugary sodas, juices, and sweetened teas with plain water, sparkling water, or unsweetened milk.',
    tip: 'Every sip of a sugary drink triggers a 30-minute acid attack on tooth enamel.',
    xp: 50,
    ta: { title: 'சர்க்கரை பானங்களை தவிர்த்தல்', instruction: 'இனிப்பு குளிர்பானங்கள் மற்றும் சாறுகளுக்கு பதிலாக சுத்தமான தண்ணீரை மட்டும் குடியுங்கள்.', tip: 'ஒவ்வொரு முறை இனிப்பு குடிக்கும்போதும் பற்களில் 30 நிமிட அமில தாக்குதல் நடக்கிறது.' },
    hi: { title: 'मीठे पेय पदार्थों से परहेज', instruction: 'सोडा, पैकेज्ड जूस की जगह सादा पानी या नारियल पानी पिएं।', tip: 'हर बार मीठा पीने से 30 मिनट तक इनेमल पर एसिड का हमला होता है।' }
  },
  {
    id: 'c5',
    day: 5,
    title: 'Fluoride / Antimicrobial Rinse',
    instruction: 'Swish with 15ml of alcohol-free fluoride or essential oil mouthwash at a separate time from brushing.',
    tip: 'Using mouthwash right after brushing washes away concentrated toothpaste fluoride; use it after lunch instead!',
    xp: 50,
    ta: { title: 'மவுத்வாஷ் வாய் கொப்பளித்தல்', instruction: 'மதிய உணவுக்குப் பின் ஆல்கஹால் இல்லாத புளூரைடு மவுத்வாஷ் கொண்டு 30 வினாடிகள் கொப்பளிக்கவும்.', tip: 'துலக்கிய உடனேயே மவுத்வாஷ் பயன்படுத்த வேண்டாம்; மதிய உணவுக்குப் பின் பயன்படுத்துவது சிறந்தது.' },
    hi: { title: 'फ्लोराइड माउथवॉश से कुल्ला', instruction: 'दोपहर के भोजन के बाद अल्कोहल-मुक्त फ्लोराइड माउथवॉश से 30 सेकंड कुल्ला करें।', tip: 'ब्रश करने के तुरंत बाद माउथवॉश न करें ताकि टूथपेस्ट का फ्लोराइड धुल न जाए।' }
  },
  {
    id: 'c6',
    day: 6,
    title: 'Self-Gum Inspection Mirror Check',
    instruction: 'Stand in good lighting, gently pull back your lips, and check your gums for redness, swelling, or bleeding.',
    tip: 'Healthy gums are coral pink, firm, and stippled like an orange peel.',
    xp: 50,
    ta: { title: 'கண்ணாடி முன் ஈறுகளை பரிசோதித்தல்', instruction: 'நல்ல வெளிச்சத்தில் உங்கள் உதடுகளை விலக்கி, ஈறுகள் சிவந்துள்ளதா அல்லது வீங்கியுள்ளதா என கவனியுங்கள்.', tip: 'ஆரோக்கியமான ஈறுகள் இளம் இளஞ்சிவப்பு நிறத்திலும், உறுதியாகவும் இருக்கும்.' },
    hi: { title: 'मसूड़ों का स्व-निरीक्षण', instruction: 'आईने के सामने अच्छी रोशनी में मसूड़ों की जांच करें कि कहीं लालिमा या सूजन तो नहीं है।', tip: 'स्वस्थ मसूड़े हल्के गुलाबी और मजबूत होते हैं।' }
  },
  {
    id: 'c7',
    day: 7,
    title: 'Toothbrush Bristle Wear Audit',
    instruction: 'Inspect your brush bristles. If they are flared, frayed, or older than 90 days, swap for a new soft-bristle head.',
    tip: 'Frayed bristles lose plaque-removal efficacy by over 40% and can abrade delicate gum tissue.',
    xp: 60,
    ta: { title: 'பல் பிரஷ் தரம் பரிசோதித்தல்', instruction: 'உங்கள் பிரஷின் முடிகள் விரிவடைந்திருந்தால் அல்லது 3 மாதங்களுக்கு மேலாகியிருந்தால் உடனே புதியதை மாற்றுங்கள்.', tip: 'தேய்ந்த பிரஷ் 40% குறைவான பிளாக்கையே நீக்கும் மற்றும் ஈறுகளைக் கீறி புண்ணாக்கும்.' },
    hi: { title: 'टूथब्रश की स्थिति की जांच', instruction: 'यदि ब्रश के ब्रिसल्स मुड़ गए हैं या 3 महीने पुराने हैं, तो तुरंत नया सॉफ्ट ब्रश लें।', tip: 'मुड़े हुए ब्रिसल्स से सफाई 40% कम होती है और मसूड़े छिल सकते हैं।' }
  }
];

export const mockDailyChallenges = dailyOralChallenges;
