/* ==========================================
   MA MARKET - Main JavaScript
   Mohamed Atef - 01013681141
   ========================================== */

let currentFilter = 'all';
let allListings = [];

// ===== INITIALIZE PAGE =====
document.addEventListener('DOMContentLoaded', function() {
    allListings = getAllListings();
    initHomePage();
    initScrollEffects();
    initAnimations();
});

// ===== HOMEPAGE INIT =====
function initHomePage() {
    if (!document.getElementById('listingsGrid')) return;

    // Update stats
    const total = allListings.length;
    const el = document.getElementById('totalAds');
    const el2 = document.getElementById('aboutTotalAds');
    if (el) animateNumber(el, total);
    if (el2) animateNumber(el2, total);

    // Update category counts
    const counts = countByCategory();
    Object.keys(counts).forEach(key => {
        const el = document.getElementById(`count-${key}`);
        if (el) el.textContent = counts[key] + ' إعلان';
    });

    // Render listings
    renderListings(allListings.slice(0, 8));
}

// ===== RENDER LISTINGS =====
function renderListings(listings) {
    const grid = document.getElementById('listingsGrid');
    const noListings = document.getElementById('noListings');
    const footer = document.getElementById('listingsFooter');
    if (!grid) return;

    if (listings.length === 0) {
        grid.innerHTML = '';
        if (noListings) noListings.classList.remove('hidden');
        if (footer) footer.classList.add('hidden');
        return;
    }

    if (noListings) noListings.classList.add('hidden');
    if (footer) footer.classList.remove('hidden');

    grid.innerHTML = listings.map((listing, index) => createListingCard(listing, index)).join('');

    // Fade in animation
    setTimeout(() => {
        grid.querySelectorAll('.listing-card').forEach((card, i) => {
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, i * 60);
        });
    }, 50);
}

// ===== CREATE LISTING CARD =====
function createListingCard(listing, index = 0) {
    const catInfo = getCategoryInfo(listing.category);
    const stars = getRandomStars();
    const starsHtml = Array.from({length: 5}, (_, i) =>
        `<i class="${i < stars ? 'fas' : 'far'} fa-star"></i>`
    ).join('');
    const isNew = (Date.now() - new Date(listing.date)) < 86400000 * 3; // 3 days

    let imageHtml;
    if (listing.images && listing.images.length > 0) {
        imageHtml = `<img src="${listing.images[0]}" alt="${escapeHtml(listing.title)}" loading="lazy" onerror="this.parentElement.innerHTML='<div class=\\'no-image\\'><i class=\\'fas fa-image\\'></i><span>لا توجد صورة</span></div>'">`;
    } else {
        // Generate gradient based on category
        const catColors = {
            electronics: '#1a3a6b', clothes: '#ec4899', furniture: '#f59e0b',
            cars: '#ff6b35', realestate: '#10b981', books: '#8b5cf6',
            sports: '#06b6d4', others: '#6b7280'
        };
        const color = catColors[listing.category] || '#1a3a6b';
        imageHtml = `
            <div class="no-image" style="background: linear-gradient(135deg, ${color}15, ${color}25);">
                <i class="${catInfo.icon}" style="color:${color};font-size:3rem;opacity:0.6;"></i>
                <span style="color:${color};opacity:0.7;font-size:0.8rem;">${catInfo.name}</span>
            </div>`;
    }

    return `
        <div class="listing-card" onclick="openListing('${listing.id}')"
             style="opacity:0;transform:translateY(15px);transition:all 0.4s ease ${index * 60}ms;">
            <div class="card-image">
                ${imageHtml}
                <div class="card-badge">${formatPrice(listing.price)}</div>
                ${isNew ? '<div class="card-new-badge">جديد</div>' : ''}
            </div>
            <div class="card-body">
                <div class="card-category badge-${listing.category}">
                    <i class="${catInfo.icon}"></i> ${catInfo.name}
                </div>
                <h3 class="card-title">${escapeHtml(listing.title)}</h3>
                <p class="card-desc">${escapeHtml(listing.description)}</p>
                <div class="card-meta">
                    <div class="card-location">
                        <i class="fas fa-map-marker-alt"></i>
                        ${escapeHtml(listing.location || 'غير محدد')}
                    </div>
                    <div class="card-stars">${starsHtml}</div>
                </div>
                <div class="card-footer">
                    <div class="card-price">
                        ${listing.price > 0 ? `<span>${new Intl.NumberFormat('ar-EG').format(listing.price)}</span><small> جنيه</small>` : '<span style="font-size:0.85rem">اتصل للسعر</span>'}
                    </div>
                    <button class="card-contact-btn" onclick="event.stopPropagation(); openContactModal('${listing.id}')">
                        <i class="fas fa-phone"></i> تواصل
                    </button>
                </div>
            </div>
        </div>
    `;
}

// ===== FILTER FUNCTIONS =====
function setFilter(btn, filter) {
    currentFilter = filter;

    // Update active button
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    // Filter listings
    const filtered = filter === 'all'
        ? allListings.slice(0, 8)
        : allListings.filter(l => l.category === filter).slice(0, 8);

    renderListings(filtered);
}

function filterByCategory(cat) {
    // Navigate to listings page with filter
    window.location.href = `listings.html?cat=${cat}`;
}

// ===== SEARCH FUNCTIONS =====
function heroSearch() {
    const query = document.getElementById('heroSearch')?.value.trim();
    const category = document.getElementById('heroCategorySelect')?.value;
    let url = 'listings.html?';
    if (query) url += `q=${encodeURIComponent(query)}&`;
    if (category) url += `cat=${category}`;
    window.location.href = url;
}

function performSearch() {
    const query = document.getElementById('heroSearchInput')?.value.trim() ||
                  document.getElementById('mobileSearchInput')?.value.trim();
    if (query) window.location.href = `listings.html?q=${encodeURIComponent(query)}`;
}

// Enter key search
document.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
        if (document.activeElement.id === 'heroSearch') heroSearch();
        if (document.activeElement.id === 'heroSearchInput') performSearch();
        if (document.activeElement.id === 'mobileSearchInput') performSearch();
    }
});

// ===== OPEN LISTING =====
function openListing(id) {
    window.location.href = `product.html?id=${id}`;
}

// ===== CONTACT MODAL =====
function openContactModal(id) {
    const listing = getListingById(id);
    if (!listing) return;

    const modal = document.getElementById('contactModal');
    const phone = listing.phone || OWNER_PHONE;
    const waPhone = formatPhoneForWhatsApp(phone);

    document.getElementById('modalSellerName').textContent =
        `تواصل مع ${listing.sellerName || 'البائع'}`;

    const productEl = document.getElementById('modalProduct');
    if (productEl) {
        productEl.textContent = listing.title;
        productEl.classList.add('visible');
    }

    const modalPhone = document.getElementById('modalPhone');
    const modalPhoneNum = document.getElementById('modalPhoneNum');
    const modalWhatsapp = document.getElementById('modalWhatsapp');

    if (modalPhone) modalPhone.href = `tel:${phone}`;
    if (modalPhoneNum) modalPhoneNum.textContent = phone;
    if (modalWhatsapp) modalWhatsapp.href = `https://wa.me/${waPhone}?text=${encodeURIComponent(`مرحباً، رأيت إعلانك على MA Market عن "${listing.title}". هل هو متاح؟`)}`;

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    const modal = document.getElementById('contactModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

function closeContactModal(event) {
    if (event.target === document.getElementById('contactModal')) {
        closeModal();
    }
}

document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') closeModal();
});

// ===== MOBILE MENU =====
function toggleMobileMenu() {
    const menu = document.getElementById('mobileMenu');
    if (menu) menu.classList.toggle('open');
}

// ===== SCROLL EFFECTS =====
function initScrollEffects() {
    const header = document.getElementById('header');
    const scrollBtn = document.getElementById('scrollTop');

    window.addEventListener('scroll', () => {
        if (header) {
            header.style.boxShadow = window.scrollY > 50
                ? '0 4px 20px rgba(0,0,0,0.12)'
                : '0 1px 3px rgba(0,0,0,0.08)';
        }
        if (scrollBtn) {
            scrollBtn.classList.toggle('visible', window.scrollY > 300);
        }
    }, { passive: true });
}

function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ===== FADE IN ANIMATIONS =====
function initAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.category-card, .step-card, .about-stat, .form-card').forEach(el => {
        el.classList.add('fade-in');
        observer.observe(el);
    });
}

// ===== ANIMATE NUMBER =====
function animateNumber(el, target) {
    let current = 0;
    const increment = Math.ceil(target / 30);
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        el.textContent = current;
    }, 50);
}

// ===== TOAST NOTIFICATION =====
function showToast(message, type = 'success') {
    let toast = document.querySelector('.toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.className = 'toast';
        document.body.appendChild(toast);
    }

    const icons = {
        success: 'fas fa-check-circle',
        error: 'fas fa-times-circle',
        warning: 'fas fa-exclamation-triangle'
    };

    toast.innerHTML = `<i class="${icons[type] || icons.success}"></i> ${message}`;
    toast.className = `toast ${type}`;

    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3500);
}

// ===== ESCAPE HTML =====
function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// ===== DATE UTILS =====
function timeAgo(dateStr) {
    return formatDate(dateStr);
}
