/* ==========================================
   MA MARKET - Sample Data & Storage
   Mohamed Atef - 01013681141
   ========================================== */

const STORAGE_KEY = 'ma_market_listings';
const OWNER_PHONE = '01013681141';
const OWNER_NAME = 'Mohamed Atef';
const SITE_NAME = 'MA Market';

const CATEGORIES = {
    electronics: { name: 'إلكترونيات', icon: 'fas fa-laptop', en: 'Electronics' },
    clothes: { name: 'ملابس', icon: 'fas fa-tshirt', en: 'Clothes' },
    furniture: { name: 'أثاث', icon: 'fas fa-couch', en: 'Furniture' },
    cars: { name: 'سيارات', icon: 'fas fa-car', en: 'Cars' },
    realestate: { name: 'عقارات', icon: 'fas fa-building', en: 'Real Estate' },
    books: { name: 'كتب', icon: 'fas fa-book', en: 'Books' },
    sports: { name: 'رياضة', icon: 'fas fa-futbol', en: 'Sports' },
    others: { name: 'أخرى', icon: 'fas fa-ellipsis-h', en: 'Others' }
};

// Sample demo listings
const DEMO_LISTINGS = [
    {
        id: 'demo-1',
        title: 'آيفون 14 برو ماكس - حالة ممتازة',
        description: 'آيفون 14 برو ماكس 256 جيجا، لون أسود، حالة ممتازة جداً. يأتي مع الكيبل الأصلي والغطاء. لا يوجد أي خدش أو كسر. السبب في البيع: شراء موديل جديد.',
        price: 25000,
        category: 'electronics',
        location: 'القاهرة',
        sellerName: 'أحمد محمد',
        phone: '01012345678',
        images: [],
        condition: 'مستعمل - ممتاز',
        date: new Date(Date.now() - 86400000).toISOString(),
        isDemo: true
    },
    {
        id: 'demo-2',
        title: 'لابتوب Dell XPS 15 - مواصفات عالية',
        description: 'لابتوب Dell XPS 15 معالج Core i7 الجيل الثاني عشر، رام 16 جيجا، SSD 512 جيجا، شاشة 15.6 بوصة 4K. مناسب للمحترفين والمصممين.',
        price: 35000,
        category: 'electronics',
        location: 'الإسكندرية',
        sellerName: 'سارة أحمد',
        phone: '01234567890',
        images: [],
        condition: 'مستعمل - جيد جداً',
        date: new Date(Date.now() - 172800000).toISOString(),
        isDemo: true
    },
    {
        id: 'demo-3',
        title: 'سيارة تويوتا كورولا 2020',
        description: 'تويوتا كورولا موديل 2020، ناقل حركة أوتوماتيك، لون أبيض. السيارة بحالة ممتازة جداً، جميع الصيانات مكتملة. السيارة مكيفة وعليها كاميرا خلفية.',
        price: 280000,
        category: 'cars',
        location: 'الجيزة',
        sellerName: 'محمود عبدالله',
        phone: '01198765432',
        images: [],
        condition: 'مستعمل - ممتاز',
        date: new Date(Date.now() - 259200000).toISOString(),
        isDemo: true
    },
    {
        id: 'demo-4',
        title: 'شقة للإيجار في مدينة نصر - 3 غرف',
        description: 'شقة للإيجار في مدينة نصر، 3 غرف نوم ومطبخ وحمامين. الدور الثالث بمصعد. قريبة من كل الخدمات والمواصلات. متاحة للإيجار الشهري.',
        price: 8000,
        category: 'realestate',
        location: 'مدينة نصر',
        sellerName: 'كريم حسين',
        phone: '01087654321',
        images: [],
        condition: 'للإيجار',
        date: new Date(Date.now() - 345600000).toISOString(),
        isDemo: true
    },
    {
        id: 'demo-5',
        title: 'طاقم غرفة نوم كامل - خشب زان',
        description: 'طاقم غرفة نوم كامل من خشب الزان الطبيعي يشمل: سرير كينج، دولاب 4 أبواب مع مرايا، كومودينو، تسريحة. الألوان: عسلي فاتح.',
        price: 18000,
        category: 'furniture',
        location: 'المنصورة',
        sellerName: 'هند عمر',
        phone: '01156789012',
        images: [],
        condition: 'مستعمل - جيد',
        date: new Date(Date.now() - 432000000).toISOString(),
        isDemo: true
    },
    {
        id: 'demo-6',
        title: 'ملابس أطفال بنات - جديدة',
        description: 'مجموعة ملابس أطفال بنات مقاسات 2-8 سنوات، كلها جديدة لم ترتدي. تشمل فساتين وبناطيل وتيشيرتات. أسعار التصفية.',
        price: 500,
        category: 'clothes',
        location: 'طنطا',
        sellerName: 'منى السيد',
        phone: '01223456789',
        images: [],
        condition: 'جديد',
        date: new Date(Date.now() - 518400000).toISOString(),
        isDemo: true
    },
    {
        id: 'demo-7',
        title: 'مجموعة كتب علمية وروايات',
        description: 'مجموعة متنوعة من الكتب تشمل روايات عربية وأجنبية، وكتب علمية وتنمية بشرية. المجموعة كاملة 50 كتاب بسعر موحد.',
        price: 1200,
        category: 'books',
        location: 'القاهرة',
        sellerName: 'عمر فاروق',
        phone: '01365432189',
        images: [],
        condition: 'مستعمل - جيد',
        date: new Date(Date.now() - 604800000).toISOString(),
        isDemo: true
    },
    {
        id: 'demo-8',
        title: 'دراجة رياضية هجومية - Giant',
        description: 'دراجة هجومية ماركة Giant موديل 2022، إطار ألومنيوم، 21 سرعة. الدراجة بحالة ممتازة، مناسبة للمسافات الطويلة وركوب الجبال.',
        price: 7500,
        category: 'sports',
        location: 'الإسكندرية',
        sellerName: 'يوسف عادل',
        phone: '01498765432',
        images: [],
        condition: 'مستعمل - جيد جداً',
        date: new Date(Date.now() - 691200000).toISOString(),
        isDemo: true
    }
];

// Initialize storage with demo data if empty
function initializeStorage() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_LISTINGS));
    }
}

// Get all listings
function getAllListings() {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : DEMO_LISTINGS;
}

// Get listing by ID
function getListingById(id) {
    const listings = getAllListings();
    return listings.find(l => l.id === id);
}

// Save new listing
function saveListing(listing) {
    const listings = getAllListings();
    listings.unshift(listing); // Add to beginning
    localStorage.setItem(STORAGE_KEY, JSON.stringify(listings));
    return listing;
}

// Delete listing
function deleteListing(id) {
    const listings = getAllListings().filter(l => l.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(listings));
}

// Generate unique ID
function generateId() {
    return 'listing-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
}

// Format price
function formatPrice(price) {
    if (!price || price === 0) return 'اتصل للسعر';
    return new Intl.NumberFormat('ar-EG').format(price) + ' جنيه';
}

// Format date
function formatDate(dateStr) {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000);

    if (diff < 60) return 'منذ لحظات';
    if (diff < 3600) return `منذ ${Math.floor(diff / 60)} دقيقة`;
    if (diff < 86400) return `منذ ${Math.floor(diff / 3600)} ساعة`;
    if (diff < 604800) return `منذ ${Math.floor(diff / 86400)} يوم`;
    return date.toLocaleDateString('ar-EG');
}

// Get category info
function getCategoryInfo(key) {
    return CATEGORIES[key] || CATEGORIES['others'];
}

// Count by category
function countByCategory() {
    const listings = getAllListings();
    const counts = {};
    Object.keys(CATEGORIES).forEach(k => counts[k] = 0);
    listings.forEach(l => {
        if (counts[l.category] !== undefined) counts[l.category]++;
    });
    return counts;
}

// Generate random stars (3-5)
function getRandomStars() {
    return Math.floor(Math.random() * 3) + 3;
}

// Phone formatting for WhatsApp
function formatPhoneForWhatsApp(phone) {
    let p = phone.replace(/\D/g, '');
    if (p.startsWith('0')) p = '2' + p;
    return p;
}

// Initialize on load
initializeStorage();
