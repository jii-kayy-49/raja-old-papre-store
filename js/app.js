/**
 * Raja Old Paper Store - Web App JavaScript
 * Handles: bilingual toggle, live rates (Google Sheet -> Excel -> defaults),
 * WhatsApp pickup form with location sharing, UI behaviour, gallery lightbox.
 */

// ============================================================
// CONFIGURATION
// ============================================================
// Google Sheet: Share -> "Anyone with the link can view".
// Columns: A = Item, B = Rate, C = Unit (kg or piece). Row 1 = headings.
const GOOGLE_SHEET_ID = '1YtnC__VpaPZQ65FW0xcX5joyWTZKdul27xFVbGydnig';
const SHOP_PHONE = '919894842323';        // WhatsApp number (country code + number, no +)
const SHOP_CALL_NUMBER = '+919894842323'; // Direct call number
// Local Excel fallback. Tip: rename the file to rates.xlsx (no spaces) and change it here.
const LOCAL_XLSX = encodeURI('Untitled spreadsheet.xlsx');

const SHEET_CSV_URL = `https://docs.google.com/spreadsheets/d/${GOOGLE_SHEET_ID}/gviz/tq?tqx=out:csv`;

// Fallback rates (used only if the sheet and Excel file both fail). "xx" shows as "Call for rate".
const DEFAULT_RATES = [
    { item_en: 'plastic', item_ta: 'பிளாஸ்டிக்', rate: 'xx', unit: 'kg' },
    { item_en: 'pet bottles', item_ta: 'PET பாட்டில்கள்', rate: 'xx', unit: 'kg' },
    { item_en: 'thagaram', item_ta: 'தகரம்', rate: 'xx', unit: 'kg' },
    { item_en: 'irumbu', item_ta: 'இரும்பு', rate: 'xx', unit: 'kg' },
    { item_en: 'kalivu', item_ta: 'கழிவு', rate: 'xx', unit: 'kg' },
    { item_en: 'plastic tagaram', item_ta: 'பிளாஸ்டிக் தகரம்', rate: 'xx', unit: 'kg' },
    { item_en: 'coconut shell', item_ta: 'தேங்காய் ஓடு', rate: 'xx', unit: 'kg' },
    { item_en: 'milk packet cover', item_ta: 'பால் பாக்கெட் கவர்', rate: 'xx', unit: 'kg' },
    { item_en: 'attai', item_ta: 'அட்டைப்பெட்டி', rate: 'xx', unit: 'kg' },
    { item_en: 'books', item_ta: 'புத்தகங்கள் / நோட்டுகள்', rate: 'xx', unit: 'kg' },
    { item_en: 'one beer bottle', item_ta: 'பீர் பாட்டில் (ஒன்று)', rate: 'xx', unit: 'piece' },
    { item_en: 'other glass bottles', item_ta: 'இதர கண்ணாடி பாட்டில்கள்', rate: 'xx', unit: 'kg' }
];

// Items that are not in the rates sheet but should still appear under "What We Buy".
// Remove an entry if you add that item to the sheet. Texts come from the buy-* keys below.
const EXTRA_BUY_ITEMS = [
    { key: 'copper', icon: '🔌' },
    { key: 'alum', icon: '🥫' },
    { key: 'ewaste', icon: '🖥️' },
    { key: 'battery', icon: '🔋' }
];

// Sheet item name (normalized, see normalize()) -> Tamil name
const ITEM_TRANSLATIONS = {
    'plastic': 'பிளாஸ்டிக்',
    'pet bottles': 'PET பாட்டில்கள்',
    'thagaram': 'தகரம்',
    'irumbu': 'இரும்பு',
    'kalivu': 'கழிவு',
    'plastic tagaram': 'பிளாஸ்டிக் தகரம்',
    'coconut shell': 'தேங்காய் ஓடு',
    'milk packet cover': 'பால் பாக்கெட் கவர்',
    'attai': 'அட்டைப்பெட்டி',
    'books': 'புத்தகங்கள் / நோட்டுகள்',
    'one beer bottle': 'பீர் பாட்டில் (ஒன்று)',
    'other glass bottles': 'இதர கண்ணாடி பாட்டில்கள்'
};

// ============================================================
// BILINGUAL DICTIONARY
// ============================================================
const TRANSLATIONS = {
    en: {
        'brand': 'Raja Old Paper Store',

        // Nav
        'nav-home': 'Home',
        'nav-rates': 'Today\'s Rates',
        'nav-buy': 'What We Buy',
        'nav-how': 'How It Works',
        'nav-gallery': 'Gallery',
        'nav-contact': 'Contact Us',

        // Hero
        'hero-badge': 'Doorstep Pickup Service',
        'hero-badge-sub': 'Accurate weighing & instant payment',
        'hero-title': 'Turn Your Scrap Into Clean Cash!',
        'hero-desc': 'Raja Old Paper Store buys your newspapers, cardboard, metal scrap, and household e-waste. We weigh at your doorstep and pay instantly!',
        'btn-call': 'Call Now',
        'btn-whatsapp': 'WhatsApp Pickup',
        'hero-pill-1': 'Accurate Scales',
        'hero-pill-2': 'Best Market Rates',
        'hero-pill-3': 'Eco-Friendly Recycle',

        // Rates
        'rates-badge': 'Live Rates',
        'rates-title': 'Today\'s Buying Scrap Rates',
        'rates-desc': 'We offer transparent prices. Rates are updated daily and reflect what we pay you at your doorstep.',
        'rates-table-item': 'Scrap Material',
        'rates-table-price': 'Our Price',
        'rates-last-update': 'Rates as of',
        'rates-loading': 'Loading latest scrap rates...',
        'rates-error': 'Could not load live rates. Please call us for current prices.',
        'rates-ewaste': 'Price depends on product condition. Contact us for a quote.',
        'rates-call': 'Call for rate',
        'unit-kg': 'per kg',
        'unit-piece': 'per pc',

        // What We Buy
        'buy-badge': 'Our Services',
        'buy-title': 'Materials We Accept',
        'buy-desc': 'We recycle a wide variety of household and commercial scrap. Here is a list of items we regularly buy.',
        'buy-news-title': 'Newspapers & Books',
        'buy-news-desc': 'Daily newspapers, textbooks, magazines, notebooks, and office files.',
        'buy-card-title': 'Cardboard Boxes',
        'buy-card-desc': 'Packing boxes, shipping boxes, carton sheets, and stiff boards.',
        'buy-iron-title': 'Iron & Steel Scrap',
        'buy-iron-desc': 'Grills, pipes, household metal wares, and construction iron scrap.',
        'buy-copper-title': 'Copper & Brass',
        'buy-copper-desc': 'Electric wires, pipes, utensils, plates, and copper alloys. Call for today\'s price.',
        'buy-alum-title': 'Aluminium Scrap',
        'buy-alum-desc': 'Aluminium sheets, frames, utensils, cans, and wire scraps. Call for today\'s price.',
        'buy-plastic-title': 'Plastics',
        'buy-plastic-desc': 'Hard plastic containers, chairs, toys, buckets, and bottles.',
        'buy-ewaste-title': 'Electronics & E-Waste',
        'buy-ewaste-desc': 'Computers, LED monitors, CPU towers, printers, and accessories. Price depends on condition.',
        'buy-battery-title': 'Lead Batteries',
        'buy-battery-desc': 'Inverter batteries, car batteries, and large battery backups. Call for today\'s price.',

        // How It Works
        'how-badge': 'Workflow',
        'how-title': 'Easy 5-Step Doorstep Pickup',
        'how-desc': 'Selling your scrap has never been easier. Check out our simple service flow.',
        'step1-title': 'Contact Us',
        'step1-desc': 'Call us or send a message on WhatsApp.',
        'step2-title': 'Share Address',
        'step2-desc': 'Send your location/address and scrap estimate.',
        'step3-title': 'We Visit You',
        'step3-desc': 'We arrange a pickup vehicle to visit your spot.',
        'step4-title': 'Accurate Weighing',
        'step4-desc': 'We weigh your scrap using digital scales.',
        'step5-title': 'Instant Cash',
        'step5-desc': 'Get paid immediately in hand or online.',

        // Gallery
        'gallery-badge': 'Our Work',
        'gallery-title': 'Gallery & Operations',
        'gallery-desc': 'Snapshots of our store, weighing machinery, collection vehicles, and recycling activities.',
        'gal-1': 'Our Scrap Store Front',
        'gal-2': 'Scrap Collection Pile',
        'gal-3': 'Doorstep Pickup Vehicle',
        'gal-4': 'Digital Weighing Process',
        'gal-sub': 'Raja Old Paper Store, Thanjavur',

        // Contact & Form
        'contact-badge': 'Get In Touch',
        'contact-title': 'Request Doorstep Pickup',
        'contact-desc': 'Fill out the form below or contact us directly. We will schedule a pickup vehicle at your convenience.',
        'form-title': 'Schedule a Pickup',
        'form-sub': 'Submit to open WhatsApp prefilled request',
        'form-label-name': 'Your Name',
        'form-label-phone': 'Mobile Number',
        'form-label-address': 'Address / Landmark',
        'form-label-location': 'Share Your Location',
        'form-label-type': 'Scrap Material Type',
        'form-placeholder-name': 'Enter your full name',
        'form-placeholder-phone': 'e.g., 9876543210',
        'form-placeholder-address': 'Enter your full address in Thanjavur',
        'form-placeholder-type': 'e.g., Newspaper (20kg), Iron (10kg)',
        'btn-location': 'Tap to Share My Home Location',
        'btn-submit': 'Book Pickup via WhatsApp',
        'loc-getting': 'Getting your location…',
        'loc-success': 'Location captured. It will be sent with your request.',
        'loc-denied': 'Location permission denied. Please type your address instead.',
        'loc-unavailable': 'Could not get your location. Please type your address.',
        'loc-timeout': 'Location request timed out. Please try again.',
        'loc-unsupported': 'Your browser does not support location sharing.',
        'form-required': 'Please fill all required fields.',
        'form-phone-invalid': 'Please enter a valid 10-digit mobile number.',
        'contact-info-title': 'Store Details',
        'info-address-title': 'Our Location',
        'info-address-desc': 'Medical College 1st Gate, Thanjavur - 613004',
        'info-phone-title': 'Call Us For Pickup',
        'info-phone-desc': 'Direct Call: ',
        'info-wa-title': 'WhatsApp Support',
        'info-wa-desc': 'WhatsApp: ',
        'info-hours-title': 'Working Hours',
        'info-hours-desc': 'Monday - Sunday: 8:00 AM - 7:00 PM',

        // Footer
        'footer-tagline': 'Helping Thanjavur stay clean and green through modern recycling services.',
        'footer-quick': 'Quick Links',
        'footer-services': 'Our Services',
        'footer-rights': 'All Rights Reserved.'
    },
    ta: {
        'brand': 'ராஜா பழைய பேப்பர் ஸ்டோர்',

        // Nav
        'nav-home': 'முகப்பு',
        'nav-rates': 'இன்றைய விலை',
        'nav-buy': 'நாங்கள் வாங்குபவை',
        'nav-how': 'செயல்முறை',
        'nav-gallery': 'புகைப்படங்கள்',
        'nav-contact': 'தொடர்புக்கு',

        // Hero
        'hero-badge': 'வீட்டு வாசலில் வாங்கும் சேவை',
        'hero-badge-sub': 'துல்லியமான எடை மற்றும் உடனடி பணம்',
        'hero-title': 'பழைய பொருட்களை விற்று பணம் பெறுங்கள்!',
        'hero-desc': 'ராஜா பழைய பேப்பர் ஸ்டோர் உங்கள் செய்தித்தாள்கள், அட்டைப்பெட்டிகள், இரும்பு கழிவுகள் மற்றும் வீட்டு மின்னணு கழிவுகளை வாங்குகிறது. உங்கள் வீட்டு வாசலுக்கே வந்து எடையிட்டு, உடனடி பணம் தருகிறோம்!',
        'btn-call': 'இப்போதே அழைக்கவும்',
        'btn-whatsapp': 'வாட்ஸ்அப் மூலம் முன்பதிவு',
        'hero-pill-1': 'துல்லியமான எடை',
        'hero-pill-2': 'சிறந்த சந்தை விலை',
        'hero-pill-3': 'சுற்றுச்சூழல் பாதுகாப்பு',

        // Rates
        'rates-badge': 'இன்றைய விலை விவரம்',
        'rates-title': 'இன்றைய பழைய பொருட்களின் விலை',
        'rates-desc': 'நாங்கள் வெளிப்படையான விலைகளை வழங்குகிறோம். விலைகள் தினமும் புதுப்பிக்கப்பட்டு, உங்கள் வீட்டு வாசலில் வழங்கப்படும் தொகையை குறிக்கிறது.',
        'rates-table-item': 'பழைய பொருள் வகை',
        'rates-table-price': 'எங்கள் விலை',
        'rates-last-update': 'விலை நிலவரம்',
        'rates-loading': 'விலை விவரங்கள் ஏற்றப்படுகின்றன...',
        'rates-error': 'விலைகளை ஏற்ற முடியவில்லை. தற்போதைய விலைக்கு எங்களை அழைக்கவும்.',
        'rates-ewaste': 'விலை பொருளின் தரத்தைப் பொறுத்தது. மேற்கோளுக்கு எங்களைத் தொடர்பு கொள்ளவும்.',
        'rates-call': 'அழைக்கவும்',
        'unit-kg': 'கிலோவிற்கு',
        'unit-piece': 'ஒன்றிற்கு',

        // What We Buy
        'buy-badge': 'எங்கள் சேவைகள்',
        'buy-title': 'நாங்கள் வாங்கும் பழைய பொருட்கள்',
        'buy-desc': 'நாங்கள் பல்வேறு வகையான வீட்டு மற்றும் வணிக ரீதியான பழைய பொருட்களை மறுசுழற்சி செய்கிறோம். நாங்கள் வாங்கும் முக்கிய பொருட்கள் கீழே:',
        'buy-news-title': 'செய்தித்தாட்கள் & புத்தகங்கள்',
        'buy-news-desc': 'தினசரி செய்தித்தாள்கள், பாடப்புத்தகங்கள், வார இதழ்கள், நோட்டுகள் மற்றும் அலுவலக கோப்புகள்.',
        'buy-card-title': 'அட்டைப்பெட்டிகள்',
        'buy-card-desc': 'பேக்கிங் பெட்டிகள், கப்பல் பெட்டிகள், அட்டை தாள்கள் மற்றும் கடினமான அட்டைகள்.',
        'buy-iron-title': 'இரும்பு மற்றும் ஸ்டீல் கழிவுகள்',
        'buy-iron-desc': 'ஜன்னல் கம்பிகள், குழாய்கள், வீட்டு உலோகப் பொருட்கள் மற்றும் கட்டுமான இரும்புக் கழிவுகள்.',
        'buy-copper-title': 'செம்பு & பித்தளை',
        'buy-copper-desc': 'மின்சார கம்பிகள், குழாய்கள், பாத்திரங்கள், தட்டுகள் மற்றும் செம்பு கலவைகள். இன்றைய விலைக்கு அழைக்கவும்.',
        'buy-alum-title': 'அலுமினிய கழிவுகள்',
        'buy-alum-desc': 'அலுமினிய தாள்கள், பிரேம்கள், பாத்திரங்கள், கேன்கள் மற்றும் கம்பி துண்டுகள். இன்றைய விலைக்கு அழைக்கவும்.',
        'buy-plastic-title': 'பிளாஸ்டிக் பொருட்கள்',
        'buy-plastic-desc': 'கடின பிளாஸ்டிக் கொள்கலன்கள், நாற்காலிகள், பொம்மைகள், வாளிகள் மற்றும் பாட்டில்கள்.',
        'buy-ewaste-title': 'மின்னணு கழிவுகள் (E-Waste)',
        'buy-ewaste-desc': 'கணினிகள், எல்இடி மானிட்டர்கள், சிபியு டவர்கள், பிரிண்டர்கள் மற்றும் பாகங்கள். விலை பொருளின் நிலையைப் பொறுத்தது.',
        'buy-battery-title': 'காரீய பேட்டரிகள்',
        'buy-battery-desc': 'இன்வெர்ட்டர் பேட்டரிகள், கார் பேட்டரிகள் மற்றும் பெரிய பேட்டரி பேக்கப்கள். இன்றைய விலைக்கு அழைக்கவும்.',

        // How It Works
        'how-badge': 'எப்படி செயல்படுகிறது',
        'how-title': 'எளிய 5-படி வீட்டு வாசல் சேவை',
        'how-desc': 'உங்கள் பழைய பொருட்களை விற்பது இப்போது மிகவும் எளிது. எங்கள் எளிய சேவை முறையை இங்கே பாருங்கள்.',
        'step1-title': 'தொடர்பு கொள்ளவும்',
        'step1-desc': 'எங்களை அழைக்கவும் அல்லது வாட்ஸ்அப் மூலம் செய்தி அனுப்பவும்.',
        'step2-title': 'முகவரியை பகிரவும்',
        'step2-desc': 'உங்கள் இருப்பிடம் மற்றும் பழைய பொருட்களின் விவரங்களை அனுப்பவும்.',
        'step3-title': 'நாங்கள் வருகிறோம்',
        'step3-desc': 'நாங்கள் உங்கள் இருப்பிடத்திற்கு வர ஒரு வாகனத்தை ஏற்பாடு செய்கிறோம்.',
        'step4-title': 'துல்லியமான எடை',
        'step4-desc': 'டிஜிட்டல் தராசு மூலம் பொருட்களை துல்லியமாக எடையிடுகிறோம்.',
        'step5-title': 'உடனடி பணம்',
        'step5-desc': 'பொருட்களைப் பெற்றுக்கொண்டு கையிலோ அல்லது ஆன்லைனிலோ பணம் பெறலாம்.',

        // Gallery
        'gallery-badge': 'புகைப்படங்கள்',
        'gallery-title': 'எங்கள் கடை & சேவைகள்',
        'gallery-desc': 'எங்கள் கடை, எடையிடும் கருவிகள், சேகரிப்பு வாகனங்கள் மற்றும் மறுசுழற்சி நடவடிக்கைகளின் புகைப்படங்கள்.',
        'gal-1': 'எங்கள் கடை முகப்பு',
        'gal-2': 'சேகரிக்கப்பட்ட பொருட்கள்',
        'gal-3': 'சேவைக்கான வாகனம்',
        'gal-4': 'டிஜிட்டல் எடையிடும் முறை',
        'gal-sub': 'ராஜா பழைய பேப்பர் ஸ்டோர், தஞ்சாவூர்',

        // Contact & Form
        'contact-badge': 'தொடர்பு கொள்ள',
        'contact-title': 'வீட்டு வாசலில் வாங்க கோரிக்கை',
        'contact-desc': 'கீழே உள்ள படிவத்தை நிரப்பவும் அல்லது எங்களை நேரடியாக தொடர்பு கொள்ளவும். உங்கள் வசதிக்கேற்ப எடையிடும் வாகனத்தை அனுப்புவோம்.',
        'form-title': 'சேவையை முன்பதிவு செய்ய',
        'form-sub': 'விவரங்களை சமர்ப்பித்தால் வாட்ஸ்அப் மெசேஜ் தயாராகும்',
        'form-label-name': 'உங்கள் பெயர்',
        'form-label-phone': 'மொபைல் எண்',
        'form-label-address': 'முகவரி / அடையாளம்',
        'form-label-location': 'உங்கள் இருப்பிடத்தைப் பகிரவும்',
        'form-label-type': 'பொருட்களின் வகை',
        'form-placeholder-name': 'முழு பெயரை உள்ளிடவும்',
        'form-placeholder-phone': 'உதாரணம்: 9876543210',
        'form-placeholder-address': 'தஞ்சாவூரில் உள்ள உங்கள் முகவரியை உள்ளிடவும்',
        'form-placeholder-type': 'உதாரணம்: பேப்பர் (20கிலோ), இரும்பு (10கிலோ)',
        'btn-location': 'என் வீட்டு இருப்பிடத்தைப் பகிர தொடவும்',
        'btn-submit': 'வாட்ஸ்அப் மூலம் முன்பதிவு செய்',
        'loc-getting': 'உங்கள் இருப்பிடம் பெறப்படுகிறது…',
        'loc-success': 'இருப்பிடம் பெறப்பட்டது. கோரிக்கையுடன் அனுப்பப்படும்.',
        'loc-denied': 'இருப்பிட அனுமதி மறுக்கப்பட்டது. முகவரியை தட்டச்சு செய்யவும்.',
        'loc-unavailable': 'இருப்பிடத்தைப் பெற முடியவில்லை. முகவரியை தட்டச்சு செய்யவும்.',
        'loc-timeout': 'இருப்பிடம் பெற நேரம் முடிந்தது. மீண்டும் முயற்சிக்கவும்.',
        'loc-unsupported': 'உங்கள் உலாவி இருப்பிடப் பகிர்வை ஆதரிக்கவில்லை.',
        'form-required': 'தயவுசெய்து தேவையான அனைத்து விபரங்களையும் பூர்த்தி செய்யவும்.',
        'form-phone-invalid': 'சரியான 10 இலக்க மொபைல் எண்ணை உள்ளிடவும்.',
        'contact-info-title': 'கடை விபரங்கள்',
        'info-address-title': 'கடை முகவரி',
        'info-address-desc': 'மருத்துவக் கல்லூரி 1வது கேட், தஞ்சாவூர் - 613004',
        'info-phone-title': 'அழைக்க வேண்டிய எண்',
        'info-phone-desc': 'தொலைபேசி எண்: ',
        'info-wa-title': 'வாட்ஸ்அப் உதவி',
        'info-wa-desc': 'வாட்ஸ்அப்: ',
        'info-hours-title': 'வேலை நேரம்',
        'info-hours-desc': 'திங்கள் - ஞாயிறு: காலை 8:00 - மாலை 7:00 மணி வரை',

        // Footer
        'footer-tagline': 'நவீன மறுசுழற்சி சேவைகள் மூலம் தஞ்சாவூரை தூய்மையாகவும் பசுமையாகவும் வைத்திருக்க உதவுகிறோம்.',
        'footer-quick': 'முக்கிய இணைப்புகள்',
        'footer-services': 'எங்கள் சேவைகள்',
        'footer-rights': 'அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.'
    }
};

// Descriptions for "What We Buy" cards, keyed by normalized item name
const ITEM_DESCRIPTIONS = {
    en: {
        'plastic': 'Plastics of various types including containers, buckets, and light plastic items.',
        'pet bottles': 'Clear and colored PET water and beverage bottles.',
        'thagaram': 'Tin containers, sheet metal, and light metal scrap.',
        'irumbu': 'Iron metal scraps, rods, pipes, and old iron structures.',
        'kalivu': 'General mixed scrap and miscellaneous recyclable waste items.',
        'plastic tagaram': 'Plastic tins, bottles, and light plastic household wares.',
        'coconut shell': 'Cleaned and dried coconut shells for fuel/charcoal recycling.',
        'milk packet cover': 'Cleaned and dried plastic milk packet covers.',
        'attai': 'Cardboard boxes, shipping cartons, and paper boards.',
        'books': 'Old books, textbooks, notebooks, and office files.',
        'one beer bottle': 'Standard glass beer bottles (priced per piece).',
        'other glass bottles': 'Glass jars, sauce bottles, and other glass containers.'
    },
    ta: {
        'plastic': 'பிளாஸ்டிக் கொள்கலன்கள், வாளிகள் மற்றும் பொம்மைகள்.',
        'pet bottles': 'சுத்தமான மற்றும் வண்ண PET குடிநீர் மற்றும் பான பாட்டில்கள்.',
        'thagaram': 'தகர டப்பாக்கள், தாள்கள் மற்றும் இலகுரக உலோக கழிவுகள்.',
        'irumbu': 'இரும்பு கம்பிகள், குழாய்கள் மற்றும் இரும்பு கட்டமைப்புகள்.',
        'kalivu': 'பொதுவான கலப்பு பழைய உலோகங்கள் மற்றும் மறுசுழற்சி கழிவுகள்.',
        'plastic tagaram': 'பிளாஸ்டிக் டப்பாக்கள், பாட்டில்கள் மற்றும் இலகுரக பொருட்கள்.',
        'coconut shell': 'எரிபொருள் மற்றும் கரி தயாரிப்பிற்கான காய்ந்த தேங்காய் ஓடுகள்.',
        'milk packet cover': 'சுத்தம் செய்யப்பட்ட பிளாஸ்டிக் பால் பாக்கெட் கவர்கள்.',
        'attai': 'அட்டைப்பெட்டிகள், பேக்கிங் அட்டைகள் மற்றும் காகித அட்டைகள்.',
        'books': 'பழைய புத்தகங்கள், பாடப்புத்தகங்கள், நோட்டுகள் மற்றும் கோப்புகள்.',
        'one beer bottle': 'நிலையான கண்ணாடி பீர் பாட்டில்கள் (ஒன்றிற்கு கட்டணம்).',
        'other glass bottles': 'கண்ணாடி ஜாடிகள், சாஸ் பாட்டில்கள் மற்றும் இதர கண்ணாடி பாட்டில்கள்.'
    }
};

// ============================================================
// HELPERS
// ============================================================
function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, c => (
        { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
}

// Lower-case, collapse spaces and fix common sheet typos so lookups still match
function normalize(s) {
    return String(s).toLowerCase().replace(/\s+/g, ' ').trim()
        .replace(/\bplatic\b/g, 'plastic')
        .replace(/\bbottels\b/g, 'bottles')
        .replace(/\bbotteles\b/g, 'bottles');
}

// localStorage can throw (private mode / blocked cookies)
function safeStorage(action, key, value) {
    try {
        return action === 'get' ? localStorage.getItem(key) : localStorage.setItem(key, value);
    } catch (e) {
        return null;
    }
}

// ============================================================
// STATE
// ============================================================
const storedLang = safeStorage('get', 'raja_paper_store_lang');
let currentLang = ['en', 'ta'].includes(storedLang) ? storedLang : 'en';
let liveRates = [];
let ratesSource = ''; // 'sheet' | 'excel' | 'fallback' | '' (still loading)

document.addEventListener('DOMContentLoaded', () => {
    setLanguage(currentLang);
    setupLanguageToggle();
    fetchRates();

    setupHeaderScroll();
    setupMobileMenu();
    setupNavActiveState();

    setupLocationButton();
    setupFormHandler();
    setupLightbox();

    const yearEl = document.getElementById('current-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
});

// ============================================================
// LANGUAGE
// ============================================================
function setupLanguageToggle() {
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const lang = btn.dataset.lang;
            if (lang !== currentLang) setLanguage(lang);
        });
    });
}

function setLanguage(lang) {
    currentLang = lang;
    safeStorage('set', 'raja_paper_store_lang', lang);
    document.documentElement.lang = lang;

    document.querySelectorAll('.lang-btn').forEach(btn => {
        const active = btn.dataset.lang === lang;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', active);
    });

    document.querySelectorAll('[data-translate]').forEach(elem => {
        const text = TRANSLATIONS[lang] && TRANSLATIONS[lang][elem.dataset.translate];
        if (!text) return;
        if (elem.tagName === 'INPUT' || elem.tagName === 'TEXTAREA') {
            elem.placeholder = text;
        } else {
            elem.textContent = text;
        }
    });

    // Re-render the parts built from JavaScript
    renderRatesStatus();
    renderRatesTable();
    renderBuySection();
}

// ============================================================
// RATES: Google Sheet -> local Excel -> defaults
// ============================================================
function parseCsv(text) {
    const rows = [];
    let row = [], cell = '', quoted = false;
    for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (quoted) {
            if (c === '"') {
                if (text[i + 1] === '"') { cell += '"'; i++; } else { quoted = false; }
            } else {
                cell += c;
            }
        } else if (c === '"') {
            quoted = true;
        } else if (c === ',') {
            row.push(cell); cell = '';
        } else if (c === '\n' || c === '\r') {
            if (c === '\r' && text[i + 1] === '\n') i++;
            row.push(cell); rows.push(row); row = []; cell = '';
        } else {
            cell += c;
        }
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows;
}

function rowsToRates(rows) {
    const out = [];
    rows.slice(1).forEach(row => {            // row 0 = headings
        const itemName = String(row[0] ?? '').trim();
        const rateVal = String(row[1] ?? '').replace(/,/g, '').trim();
        if (!itemName || !rateVal) return;    // skip blank rows
        const key = normalize(itemName);
        const unitCell = normalize(row[2] ?? '');
        const isPiece = unitCell.startsWith('piece') || unitCell === 'pc' || unitCell === 'pcs' || key === 'one beer bottle';
        out.push({
            item_en: itemName,
            item_ta: ITEM_TRANSLATIONS[key] || itemName,
            rate: rateVal,
            unit: isPiece ? 'piece' : 'kg'
        });
    });
    return out;
}

async function loadFromSheet() {
    const res = await fetch(SHEET_CSV_URL, { cache: 'no-store' });
    if (!res.ok) throw new Error('Google Sheet fetch failed');
    return rowsToRates(parseCsv(await res.text()));
}

async function loadFromExcel() {
    if (typeof XLSX === 'undefined') throw new Error('SheetJS not loaded');
    const res = await fetch(LOCAL_XLSX, { cache: 'no-store' });
    if (!res.ok) throw new Error('Excel file fetch failed');
    const wb = XLSX.read(new Uint8Array(await res.arrayBuffer()), { type: 'array' });
    return rowsToRates(XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1 }));
}

async function fetchRates() {
    let rates = [], source = '';
    for (const [name, loader] of [['sheet', loadFromSheet], ['excel', loadFromExcel]]) {
        try {
            rates = await loader();
            if (rates.length) { source = name; break; }
        } catch (err) {
            console.warn(`Rates from ${name} failed:`, err);
        }
    }
    ratesSource = rates.length ? source : 'fallback';
    liveRates = rates.length ? rates : DEFAULT_RATES;

    renderRatesStatus();
    renderRatesTable();
    renderBuySection();
}

// The date is shown only for the live Google Sheet, where "as of today" is true
function renderRatesStatus() {
    const el = document.getElementById('rates-status-msg');
    if (!el) return;
    const tr = TRANSLATIONS[currentLang];
    if (ratesSource === 'sheet') {
        const date = new Date().toLocaleDateString(currentLang === 'ta' ? 'ta-IN' : 'en-IN',
            { day: 'numeric', month: 'short', year: 'numeric' });
        el.textContent = `${tr['rates-last-update']}: ${date}`;
    } else if (ratesSource === 'fallback') {
        el.textContent = tr['rates-error'];
    } else {
        el.textContent = '';
    }
}

// ============================================================
// RENDERING (all dynamic text is escaped)
// ============================================================
function formatRate(rate) {
    if (/^\d+(\.\d+)?$/.test(rate)) {
        return `<span class="rate-price">₹${escapeHtml(rate)}</span>`;
    }
    // Not a number ("xx", "-", text): ask the customer to call
    return `<span class="rate-price rate-text">${escapeHtml(TRANSLATIONS[currentLang]['rates-call'])}</span>`;
}

function renderRatesTable() {
    const container = document.getElementById('rates-table-container');
    if (!container || liveRates.length === 0) return;
    const tr = TRANSLATIONS[currentLang];

    const cards = liveRates.map(r => {
        const name = escapeHtml(currentLang === 'ta' ? r.item_ta : r.item_en);
        const unit = escapeHtml(tr['unit-' + r.unit] || '');
        const isNumber = /^\d+(\.\d+)?$/.test(r.rate);
        return `
            <div class="rate-card">
                <div class="rate-card-main">
                    <div class="rate-icon-container">${getRateIcon(r.item_en)}</div>
                    <div class="rate-item-name">${name}</div>
                </div>
                <div class="rate-price-container">
                    ${formatRate(r.rate)}
                    ${isNumber ? `<span class="rate-unit">/ ${unit}</span>` : ''}
                </div>
            </div>`;
    }).join('');

    container.innerHTML = `
        <div class="rates-grid">${cards}</div>
        <div class="e-waste-notice">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12.001 2.002c-5.522 0-9.999 4.477-9.999 9.999 0 5.522 4.477 9.999 9.999 9.999 5.522 0 9.999-4.477 9.999-9.999 0-5.522-4.477-9.999-9.999-9.999zm1.001 15h-2v-2h2v2zm0-4h-2v-6h2v6z"/>
            </svg>
            <span data-translate="rates-ewaste">${escapeHtml(tr['rates-ewaste'])}</span>
        </div>`;
}

function renderBuySection() {
    const buyGrid = document.querySelector('.buy-grid');
    if (!buyGrid || liveRates.length === 0) return;
    const tr = TRANSLATIONS[currentLang];

    const sheetCards = liveRates.map(r => {
        const name = escapeHtml(currentLang === 'ta' ? r.item_ta : r.item_en);
        const desc = escapeHtml(getItemDescription(r.item_en, currentLang));
        return `
            <div class="buy-card">
                <div class="buy-icon">${getRateIcon(r.item_en)}</div>
                <div class="buy-details"><h3>${name}</h3><p>${desc}</p></div>
            </div>`;
    });

    const extraCards = EXTRA_BUY_ITEMS.map(x => `
            <div class="buy-card">
                <div class="buy-icon">${x.icon}</div>
                <div class="buy-details">
                    <h3>${escapeHtml(tr[`buy-${x.key}-title`] || '')}</h3>
                    <p>${escapeHtml(tr[`buy-${x.key}-desc`] || '')}</p>
                </div>
            </div>`);

    buyGrid.innerHTML = sheetCards.concat(extraCards).join('');
}

function getRateIcon(itemName) {
    const item = normalize(itemName);
    if (item.includes('paper') || item.includes('news') || item.includes('books')) return '📚';
    if (item.includes('irumbu') || item.includes('iron') || item.includes('steel') || item.includes('metal')) return '⛓️';
    if (item.includes('pet') || item.includes('bottle')) return '🍾';
    if (item.includes('milk') || item.includes('cover')) return '🥛';
    if (item.includes('coconut')) return '🥥';
    if (item.includes('plastic')) return '🥤';
    if (item.includes('cardboard') || item.includes('attai')) return '📦';
    if (item.includes('thagaram')) return '🥫';
    return '♻️';
}

function getItemDescription(itemName, lang) {
    const key = normalize(itemName);
    return (ITEM_DESCRIPTIONS[lang] && ITEM_DESCRIPTIONS[lang][key]) ||
        (lang === 'ta' ? 'மறுசுழற்சிக்கான சிறந்த சந்தை விலை.' : 'Recycled at the best market rates.');
}

// ============================================================
// NAVIGATION
// ============================================================
function setupHeaderScroll() {
    const header = document.querySelector('header');
    if (!header) return;
    const update = () => header.classList.toggle('scrolled', window.scrollY > 50);
    window.addEventListener('scroll', update, { passive: true });
    update();
}

function setupMobileMenu() {
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    if (!menuToggle || !navLinks) return;

    const setOpen = open => {
        menuToggle.classList.toggle('active', open);
        navLinks.classList.toggle('active', open);
        menuToggle.setAttribute('aria-expanded', open);
    };

    menuToggle.addEventListener('click', () => setOpen(!navLinks.classList.contains('active')));
    navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
}

function setupNavActiveState() {
    const sections = [...document.querySelectorAll('section[id]')];
    const navLinks = document.querySelectorAll('.nav-links a');
    if (!sections.length) return;

    let ticking = false;
    const update = () => {
        const pos = window.scrollY + 150;
        const current = sections.find(s => pos >= s.offsetTop && pos < s.offsetTop + s.offsetHeight);
        navLinks.forEach(l =>
            l.classList.toggle('active', !!current && l.getAttribute('href') === `#${current.id}`));
        ticking = false;
    };

    window.addEventListener('scroll', () => {
        if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
}

// ============================================================
// LOCATION SHARING
// ============================================================
function setupLocationButton() {
    const btn = document.getElementById('btn-share-location');
    const status = document.getElementById('location-status');
    const hidden = document.getElementById('location-link');
    if (!btn || !status || !hidden) return;

    const show = (type, key) => {
        status.className = `location-status ${type}`;
        status.textContent = TRANSLATIONS[currentLang][key];
    };

    btn.addEventListener('click', () => {
        if (!navigator.geolocation) return show('error', 'loc-unsupported');
        show('success', 'loc-getting');

        // Works on HTTPS (or localhost) only
        navigator.geolocation.getCurrentPosition(
            pos => {
                const { latitude, longitude } = pos.coords;
                hidden.value = `https://maps.google.com/?q=${latitude.toFixed(6)},${longitude.toFixed(6)}`;
                show('success', 'loc-success');
            },
            err => {
                hidden.value = '';
                show('error', err.code === 1 ? 'loc-denied' : err.code === 3 ? 'loc-timeout' : 'loc-unavailable');
            },
            { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
        );
    });
}

// ============================================================
// PICKUP FORM -> WHATSAPP
// ============================================================
function setupFormHandler() {
    const form = document.getElementById('pickup-form');
    if (!form) return;

    form.addEventListener('submit', e => {
        e.preventDefault();
        const tr = TRANSLATIONS[currentLang];

        const nameVal = form.querySelector('#name').value.trim();
        const mobileVal = form.querySelector('#mobile').value.trim();
        const addressVal = form.querySelector('#address').value.trim();
        const typeVal = form.querySelector('#scrap-type').value.trim();
        const locationLink = (document.getElementById('location-link') || {}).value || '';

        if (!nameVal || !mobileVal || !addressVal) {
            alert(tr['form-required']);
            return;
        }

        const phoneDigits = mobileVal.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
        if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
            alert(tr['form-phone-invalid']);
            return;
        }

        const L = currentLang === 'ta' ? {
            greet: 'வணக்கம் ராஜா பழைய பேப்பர் ஸ்டோர், வீட்டு வாசலில் பழைய பொருட்கள் வாங்கும் சேவையை முன்பதிவு செய்ய விரும்புகிறேன்.',
            name: 'பெயர்', phone: 'மொபைல் எண்', address: 'முகவரி',
            loc: 'இருப்பிடம் (Google Maps)', type: 'பொருட்களின் வகை', fallback: 'பொதுவான பழைய பொருட்கள்'
        } : {
            greet: 'Hello Raja Old Paper Store, I would like to book a doorstep scrap pickup.',
            name: 'Name', phone: 'Mobile Number', address: 'Address',
            loc: 'Location (Google Maps)', type: 'Scrap Material', fallback: 'General Scrap'
        };

        const lines = [
            L.greet, '',
            `👤 *${L.name}:* ${nameVal}`,
            `📞 *${L.phone}:* ${phoneDigits}`,
            `📍 *${L.address}:* ${addressVal}`
        ];
        if (locationLink) lines.push(`🗺️ *${L.loc}:* ${locationLink}`);
        lines.push(`♻️ *${L.type}:* ${typeVal || L.fallback}`);

        const waUrl = `https://api.whatsapp.com/send?phone=${SHOP_PHONE}&text=${encodeURIComponent(lines.join('\n'))}`;
        const win = window.open(waUrl, '_blank', 'noopener');
        if (!win) window.location.href = waUrl; // popup blocked

        form.reset();
        // reset() does not clear hidden inputs
        const hidden = document.getElementById('location-link');
        const status = document.getElementById('location-status');
        if (hidden) hidden.value = '';
        if (status) { status.className = 'location-status'; status.textContent = ''; }
    });
}

// ============================================================
// GALLERY LIGHTBOX
// ============================================================
function setupLightbox() {
    const lightbox = document.getElementById('lightbox');
    if (!lightbox) return;
    const lightboxImg = lightbox.querySelector('img');
    const lightboxCaption = lightbox.querySelector('.lightbox-caption');
    const closeBtn = lightbox.querySelector('.lightbox-close');
    let lastFocused = null;

    function openLightbox(item) {
        const img = item.querySelector('img');
        const title = item.querySelector('.gallery-overlay h4');
        if (!img || !lightboxImg) return;
        lastFocused = item;
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt || '';
        if (lightboxCaption) lightboxCaption.textContent = title ? title.textContent : '';
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
        if (closeBtn) closeBtn.focus();
    }

    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
        if (lastFocused) lastFocused.focus();
    }

    document.querySelectorAll('.gallery-item').forEach(item => {
        item.addEventListener('click', () => openLightbox(item));
        item.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(item); }
        });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && lightbox.classList.contains('active')) closeLightbox();
    });
}
