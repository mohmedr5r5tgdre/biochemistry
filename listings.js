/* ==========================================
   MA MARKET - Listings Page JavaScript
   ========================================== */

let filteredListings = [];
let displayedCount = 0;
const PAGE_SIZE = 12;
let activeCategory = 'all';

document.addEventListener('DOMContentLoaded', function () {
    parseUrlParams();
    initSidebarCounts();
    loadListings();
});

// ===== PARSE URL PARAMS =====
function parseUrlParams() {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get('cat');
    const q = params.get('q');

    if (cat) {
        activeCategory = cat;
        // Update filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === cat);
        });
        document.getElementById('filterCategory').value = cat;

        const catInfo = getCategoryInfo(cat);
        document.getElementById('activeFilter').textContent = `• ${catInfo.name}`;
    }

    if (q) {
        document.getElementById('heroSearchInput').value = q;
        document.getElementById('mobileSearchInput').value = q;
        document.getElementById('activeFilter').textContent = `• بحث عن: "${q}"`;
    }
}

// ===== INIT SIDEBAR COUNTS =====
function initSidebarCounts() {
    const counts = countByCategory();
    const container = document.getElementById('sidebarCatCounts');
    if (!container) return;

    container.innerHTML = Object.entries(CATEGORIES).map(([key, cat]) => `
        <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 12px;border-radius:8px;cursor:pointer;transition:all 0.2s;margin-bottom:4px;"
             onclick="setFilter(null, '${key}')"
             onmouseover="this.style.background='var(--gray-100)'"
             onmouseout="this.style.background='transparent'">
            <span style="font-size:0.82rem;color:var(--gray-700);display:flex;align-items:center;gap:6px;">
                <i class="${cat.icon}" style="color:var(--primary);width:14px;"></i>
                ${cat.name}
            </span>
            <span style="font-size:0.75rem;background:var(--gray-100);color:var(--gray-500);padding:2px 8px;border-radius:99px;">
                ${counts[key]}
            </span>
        </div>
    `).join('');
}

// ===== LOAD LISTINGS =====
function loadListings() {
    let listings = getAllListings();
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');

    // Apply category filter
    if (activeCategory !== 'all') {
        listings = listings.filter(l => l.category === activeCategory);
    }

    // Apply search query
    if (q) {
        const query = q.toLowerCase();
        listings = listings.filter(l =>
            l.title.toLowerCase().includes(query) ||
            l.description.toLowerCase().includes(query) ||
            (l.location && l.location.toLowerCase().includes(query))
        );
    }

    filteredListings = listings;
    displayedCount = 0;
    renderPage();
}

// ===== APPLY FILTERS =====
function applyFilters() {
    let listings = getAllListings();

    const cat = document.getElementById('filterCategory').value;
    const cond = document.getElementById('filterCondition').value;
    const minP = parseFloat(document.getElementById('filterMinPrice').value) || 0;
    const maxP = parseFloat(document.getElementById('filterMaxPrice').value) || Infinity;
    const loc = document.getElementById('filterLocation').value.toLowerCase();
    const sort = document.getElementById('filterSort').value;

    if (cat) listings = listings.filter(l => l.category === cat);
    if (cond) listings = listings.filter(l => l.condition === cond);
    if (minP > 0) listings = listings.filter(l => l.price >= minP);
    if (maxP < Infinity) listings = listings.filter(l => l.price <= maxP);
    if (loc) listings = listings.filter(l => l.location && l.location.toLowerCase().includes(loc));

    // Sort
    listings = sortData(listings, sort);

    filteredListings = listings;
    displayedCount = 0;
    renderPage();

    // Update active filter text
    let filterText = '';
    if (cat) filterText += ` • ${getCategoryInfo(cat).name}`;
    if (cond) filterText += ` • ${cond}`;
    if (loc) filterText += ` • ${loc}`;
    document.getElementById('activeFilter').textContent = filterText;

    // Scroll to results
    document.querySelector('.listings-main').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ===== RESET FILTERS =====
function resetFilters() {
    document.getElementById('filterCategory').value = '';
    document.getElementById('filterCondition').value = '';
    document.getElementById('filterMinPrice').value = '';
    document.getElementById('filterMaxPrice').value = '';
    document.getElementById('filterLocation').value = '';
    document.getElementById('filterSort').value = 'newest';
    document.getElementById('activeFilter').textContent = '';
    activeCategory = 'all';

    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === 'all');
    });

    loadListings();
}

// ===== SORT =====
function sortData(listings, sort) {
    return [...listings].sort((a, b) => {
        switch (sort) {
            case 'newest': return new Date(b.date) - new Date(a.date);
            case 'oldest': return new Date(a.date) - new Date(b.date);
            case 'price_asc': return (a.price || 0) - (b.price || 0);
            case 'price_desc': return (b.price || 0) - (a.price || 0);
            default: return 0;
        }
    });
}

function sortListings(value) {
    filteredListings = sortData(filteredListings, value);
    displayedCount = 0;
    renderPage();
}

// ===== RENDER PAGE =====
function renderPage() {
    const grid = document.getElementById('listingsGrid');
    const noListings = document.getElementById('noListings');
    const loadMore = document.getElementById('loadMoreSection');
    const countEl = document.getElementById('resultsCount');

    if (countEl) countEl.textContent = filteredListings.length;

    if (filteredListings.length === 0) {
        grid.innerHTML = '';
        noListings.classList.remove('hidden');
        if (loadMore) loadMore.classList.add('hidden');
        return;
    }

    noListings.classList.add('hidden');

    const toShow = filteredListings.slice(0, displayedCount + PAGE_SIZE);
    displayedCount = toShow.length;
    grid.innerHTML = toShow.map((l, i) => createListingCard(l, i)).join('');

    // Show load more if needed
    if (loadMore) {
        loadMore.classList.toggle('hidden', displayedCount >= filteredListings.length);
    }

    // Animate cards
    setTimeout(() => {
        grid.querySelectorAll('.listing-card').forEach((card, i) => {
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, i * 40);
        });
    }, 50);
}

// ===== LOAD MORE =====
function loadMore() {
    const grid = document.getElementById('listingsGrid');
    const next = filteredListings.slice(displayedCount, displayedCount + PAGE_SIZE);

    next.forEach((listing, i) => {
        const card = document.createElement('div');
        card.innerHTML = createListingCard(listing, i);
        const cardEl = card.firstElementChild;
        grid.appendChild(cardEl);
        setTimeout(() => {
            cardEl.style.opacity = '1';
            cardEl.style.transform = 'translateY(0)';
        }, i * 50);
    });

    displayedCount += next.length;

    const loadMoreBtn = document.getElementById('loadMoreSection');
    if (loadMoreBtn) {
        loadMoreBtn.classList.toggle('hidden', displayedCount >= filteredListings.length);
    }
}

// ===== SET FILTER (override for listings page) =====
function setFilter(btn, filter) {
    activeCategory = filter;

    if (btn) {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    } else {
        document.querySelectorAll('.filter-btn').forEach(b => {
            b.classList.toggle('active', b.dataset.filter === filter);
        });
    }

    document.getElementById('filterCategory').value = filter === 'all' ? '' : filter;

    if (filter !== 'all') {
        const catInfo = getCategoryInfo(filter);
        document.getElementById('activeFilter').textContent = `• ${catInfo.name}`;
    } else {
        document.getElementById('activeFilter').textContent = '';
    }

    loadListings();
}
