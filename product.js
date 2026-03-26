/* ==========================================
   MA MARKET - Product Detail JavaScript
   ========================================== */

let currentListing = null;
let currentImageIndex = 0;

document.addEventListener('DOMContentLoaded', function () {
    loadProduct();
    initScrollEffects();
});

// ===== LOAD PRODUCT =====
function loadProduct() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');

    const loadingState = document.getElementById('loadingState');
    const notFoundState = document.getElementById('notFoundState');
    const productContent = document.getElementById('productContent');

    if (!id) {
        if (loadingState) loadingState.classList.add('hidden');
        if (notFoundState) notFoundState.classList.remove('hidden');
        return;
    }

    // Simulate loading
    setTimeout(() => {
        const listing = getListingById(id);

        if (loadingState) loadingState.classList.add('hidden');

        if (!listing) {
            if (notFoundState) notFoundState.classList.remove('hidden');
            return;
        }

        currentListing = listing;

        if (productContent) productContent.classList.remove('hidden');

        renderProduct(listing);
        loadRelatedListings(listing);

        // Update page title
        document.title = `${listing.title} - MA Market`;

    }, 500);
}

// ===== RENDER PRODUCT =====
function renderProduct(listing) {
    const catInfo = getCategoryInfo(listing.category);

    // Breadcrumb
    const breadcrumbCat = document.getElementById('breadcrumbCat');
    const breadcrumbTitle = document.getElementById('breadcrumbTitle');
    if (breadcrumbCat) {
        breadcrumbCat.innerHTML = `<a href="listings.html?cat=${listing.category}">${catInfo.name}</a>`;
    }
    if (breadcrumbTitle) {
        breadcrumbTitle.textContent = listing.title.length > 40
            ? listing.title.substring(0, 40) + '...'
            : listing.title;
    }

    // Category Badge
    const catEl = document.getElementById('productCategory');
    if (catEl) {
        catEl.innerHTML = `<i class="${catInfo.icon}"></i> ${catInfo.name}`;
        catEl.className = `card-category badge-${listing.category}`;
    }

    // Date
    const dateEl = document.getElementById('productDate');
    if (dateEl) dateEl.textContent = formatDate(listing.date);

    // Title
    const titleEl = document.getElementById('productTitle');
    if (titleEl) titleEl.textContent = listing.title;

    // Price
    const priceEl = document.getElementById('productPrice');
    if (priceEl) {
        priceEl.innerHTML = listing.price > 0
            ? `<span>${new Intl.NumberFormat('ar-EG').format(listing.price)}</span><small> جنيه</small>`
            : '<span style="font-size:1.2rem;">يتفق عليه</span>';
    }

    // Sidebar Price
    const sidebarPriceEl = document.getElementById('sidebarPrice');
    if (sidebarPriceEl) {
        sidebarPriceEl.textContent = listing.price > 0
            ? new Intl.NumberFormat('ar-EG').format(listing.price) + ' جنيه'
            : 'يتفق عليه';
    }

    // Meta Tags
    const metaEl = document.getElementById('productMetaTags');
    if (metaEl) {
        const tags = [
            { icon: 'fas fa-tag', text: listing.condition || 'غير محدد' },
            { icon: 'fas fa-map-marker-alt', text: listing.location || 'غير محدد' },
            { icon: 'fas fa-calendar-alt', text: formatDate(listing.date) },
        ];
        metaEl.innerHTML = tags.map(t => `
            <span class="meta-tag">
                <i class="${t.icon}"></i> ${escapeHtml(t.text)}
            </span>
        `).join('');
    }

    // Description
    const descEl = document.getElementById('productDescription');
    if (descEl) descEl.textContent = listing.description;

    // Gallery
    renderGallery(listing.images);

    // Seller Info
    const sellerNameEl = document.getElementById('sellerName');
    const sellerAvatarEl = document.getElementById('sellerAvatar');
    const callBtn = document.getElementById('callBtn');
    const callBtnText = document.getElementById('callBtnText');
    const whatsappBtn = document.getElementById('whatsappBtn');

    const sellerPhone = listing.phone || OWNER_PHONE;
    const sellerName = listing.sellerName || 'بائع';
    const waPhone = formatPhoneForWhatsApp(sellerPhone);

    if (sellerNameEl) sellerNameEl.textContent = sellerName;
    if (sellerAvatarEl) sellerAvatarEl.textContent = sellerName.charAt(0).toUpperCase() || '؟';
    if (callBtn) {
        callBtn.href = `tel:${sellerPhone}`;
        if (callBtnText) callBtnText.textContent = sellerPhone;
    }
    if (whatsappBtn) {
        whatsappBtn.href = `https://wa.me/${waPhone}?text=${encodeURIComponent(`مرحباً، رأيت إعلانك على MA Market عن "${listing.title}". هل هو متاح؟`)}`;
    }

    // Seller ads count
    const allListings = getAllListings();
    const sellerAds = allListings.filter(l =>
        l.phone === listing.phone || l.sellerName === listing.sellerName
    ).length;
    const sellerAdsEl = document.getElementById('sellerAdsCount');
    if (sellerAdsEl) sellerAdsEl.textContent = sellerAds;
}

// ===== RENDER GALLERY =====
function renderGallery(images) {
    const galleryMain = document.getElementById('galleryMain');
    const galleryThumbs = document.getElementById('galleryThumbs');
    const gallerySection = document.getElementById('gallerySection');

    if (!images || images.length === 0) {
        // Show default no image
        return;
    }

    currentImageIndex = 0;

    // Main image
    galleryMain.innerHTML = `
        <img id="mainGalleryImg" src="${images[0]}" alt="صورة المنتج" onerror="this.parentElement.innerHTML='<div class=\\'no-image\\'><i class=\\'fas fa-image\\'></i><span>تعذر تحميل الصورة</span></div>'">
        ${images.length > 1 ? `
        <button class="gallery-nav gallery-prev" onclick="changeImage(-1)">
            <i class="fas fa-chevron-right"></i>
        </button>
        <button class="gallery-nav gallery-next" onclick="changeImage(1)">
            <i class="fas fa-chevron-left"></i>
        </button>
        ` : ''}
        <div style="position:absolute;bottom:12px;right:12px;background:rgba(0,0,0,0.5);color:white;padding:4px 10px;border-radius:99px;font-size:0.75rem;" id="imageCounter">
            ${images.length > 1 ? `1 / ${images.length}` : ''}
        </div>
    `;

    // Thumbnails
    if (images.length > 1) {
        galleryThumbs.style.display = 'flex';
        galleryThumbs.innerHTML = images.map((img, i) => `
            <div class="gallery-thumb ${i === 0 ? 'active' : ''}" onclick="setImage(${i})">
                <img src="${img}" alt="صورة ${i + 1}" onerror="this.src=''">
            </div>
        `).join('');
    }
}

// ===== CHANGE IMAGE =====
function changeImage(direction) {
    if (!currentListing?.images?.length) return;
    const images = currentListing.images;
    currentImageIndex = (currentImageIndex + direction + images.length) % images.length;
    setImage(currentImageIndex);
}

function setImage(index) {
    if (!currentListing?.images?.length) return;
    currentImageIndex = index;
    const images = currentListing.images;

    const mainImg = document.getElementById('mainGalleryImg');
    if (mainImg) {
        mainImg.style.opacity = '0';
        setTimeout(() => {
            mainImg.src = images[index];
            mainImg.style.opacity = '1';
            mainImg.style.transition = 'opacity 0.3s ease';
        }, 150);
    }

    // Update counter
    const counter = document.getElementById('imageCounter');
    if (counter) counter.textContent = `${index + 1} / ${images.length}`;

    // Update thumbnails
    document.querySelectorAll('.gallery-thumb').forEach((thumb, i) => {
        thumb.classList.toggle('active', i === index);
    });
}

// ===== LOAD RELATED LISTINGS =====
function loadRelatedListings(listing) {
    const all = getAllListings();
    const related = all
        .filter(l => l.id !== listing.id && l.category === listing.category)
        .slice(0, 4);

    const grid = document.getElementById('relatedListings');
    if (!grid) return;

    if (related.length === 0) {
        grid.parentElement.style.display = 'none';
        return;
    }

    grid.innerHTML = related.map((l, i) => createListingCard(l, i)).join('');

    setTimeout(() => {
        grid.querySelectorAll('.listing-card').forEach((card, i) => {
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, i * 80);
        });
    }, 100);
}

// ===== SHARE FUNCTIONS =====
function shareWhatsApp() {
    if (!currentListing) return;
    const text = `🛍️ شاهد هذا الإعلان على MA Market!\n\n*${currentListing.title}*\n💰 السعر: ${formatPrice(currentListing.price)}\n📍 ${currentListing.location || ''}\n\n${window.location.href}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
}

function copyLink() {
    navigator.clipboard.writeText(window.location.href).then(() => {
        showToast('تم نسخ الرابط!', 'success');
    }).catch(() => {
        // Fallback
        const el = document.createElement('textarea');
        el.value = window.location.href;
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        el.remove();
        showToast('تم نسخ الرابط!', 'success');
    });
}
