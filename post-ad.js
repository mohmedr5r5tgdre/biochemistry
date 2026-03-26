/* ==========================================
   MA MARKET - Post Ad JavaScript
   ========================================== */

let uploadedImages = [];
const MAX_IMAGES = 6;

document.addEventListener('DOMContentLoaded', function () {
    initUploadArea();
    initCharCounters();
    updateProgress();
});

// ===== INIT UPLOAD AREA =====
function initUploadArea() {
    const area = document.getElementById('uploadArea');
    if (!area) return;

    area.addEventListener('dragover', e => {
        e.preventDefault();
        area.classList.add('drag-over');
    });

    area.addEventListener('dragleave', () => area.classList.remove('drag-over'));

    area.addEventListener('drop', e => {
        e.preventDefault();
        area.classList.remove('drag-over');
        const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
        processImages(files);
    });
}

// ===== INIT CHAR COUNTERS =====
function initCharCounters() {
    const titleInput = document.getElementById('title');
    const descInput = document.getElementById('description');

    if (titleInput) {
        titleInput.addEventListener('input', () => {
            document.getElementById('titleCount').textContent = `${titleInput.value.length}/100`;
        });
    }

    if (descInput) {
        descInput.addEventListener('input', () => {
            document.getElementById('descCount').textContent = `${descInput.value.length}/1000`;
        });
    }
}

// ===== HANDLE IMAGE UPLOAD =====
function handleImageUpload(input) {
    const files = Array.from(input.files);
    processImages(files);
    input.value = ''; // Reset input
}

function processImages(files) {
    const remaining = MAX_IMAGES - uploadedImages.length;
    const toProcess = files.slice(0, remaining);

    if (files.length > remaining) {
        showToast(`يمكنك إضافة ${remaining} صورة فقط`, 'warning');
    }

    toProcess.forEach(file => {
        if (file.size > 5 * 1024 * 1024) {
            showToast(`الصورة "${file.name}" أكبر من 5MB`, 'error');
            return;
        }

        const reader = new FileReader();
        reader.onload = e => {
            uploadedImages.push(e.target.result);
            renderImagePreviews();
            updateProgress();
        };
        reader.readAsDataURL(file);
    });
}

// ===== RENDER IMAGE PREVIEWS =====
function renderImagePreviews() {
    const container = document.getElementById('imagePreviews');
    if (!container) return;

    container.innerHTML = uploadedImages.map((img, i) => `
        <div class="image-preview-item">
            <img src="${img}" alt="صورة ${i + 1}">
            ${i === 0 ? '<div style="position:absolute;bottom:4px;right:4px;background:var(--primary);color:white;font-size:0.6rem;padding:2px 6px;border-radius:4px;font-weight:700;">رئيسية</div>' : ''}
            <button class="remove-img" onclick="removeImage(${i})" title="حذف الصورة">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `).join('');

    // Update upload area hint
    const uploadText = document.querySelector('.upload-text');
    if (uploadText) {
        uploadText.textContent = uploadedImages.length >= MAX_IMAGES
            ? `وصلت للحد الأقصى (${MAX_IMAGES} صور)`
            : `تم إضافة ${uploadedImages.length}/${MAX_IMAGES} صور - اضغط لإضافة المزيد`;
    }
}

// ===== REMOVE IMAGE =====
function removeImage(index) {
    uploadedImages.splice(index, 1);
    renderImagePreviews();
    updateProgress();
}

// ===== UPDATE PROGRESS =====
function updateProgress() {
    const fields = [
        !!document.getElementById('title')?.value.trim(),
        !!document.getElementById('category')?.value,
        !!document.getElementById('condition')?.value,
        !!document.getElementById('description')?.value.trim(),
        !!document.getElementById('location')?.value.trim(),
        !!document.getElementById('sellerName')?.value.trim(),
        !!document.getElementById('phone')?.value.trim(),
    ];

    const filled = fields.filter(Boolean).length;
    const percent = Math.round((filled / fields.length) * 100);

    const bar = document.getElementById('progressBar');
    const percentEl = document.getElementById('progressPercent');

    if (bar) bar.style.width = percent + '%';
    if (percentEl) {
        percentEl.textContent = percent + '%';
        percentEl.style.color = percent < 50 ? 'var(--warning)' :
                                 percent < 100 ? 'var(--primary)' : 'var(--success)';
    }
}

// ===== VALIDATE FORM =====
function validateForm() {
    const fields = [
        { id: 'title', label: 'عنوان الإعلان' },
        { id: 'category', label: 'الفئة' },
        { id: 'condition', label: 'حالة المنتج' },
        { id: 'description', label: 'وصف المنتج' },
        { id: 'location', label: 'المنطقة' },
        { id: 'sellerName', label: 'الاسم' },
        { id: 'phone', label: 'رقم الهاتف' },
    ];

    for (const field of fields) {
        const el = document.getElementById(field.id);
        if (!el || !el.value.trim()) {
            el?.classList.add('error');
            el?.focus();
            showToast(`⚠️ يرجى إدخال ${field.label}`, 'error');

            // Remove error class after 3s
            setTimeout(() => el?.classList.remove('error'), 3000);
            return false;
        }
    }

    // Validate phone
    const phone = document.getElementById('phone').value.trim();
    if (!/^01[0-9]{9}$/.test(phone)) {
        document.getElementById('phone').classList.add('error');
        showToast('رقم الهاتف غير صحيح. يجب أن يبدأ بـ 01', 'error');
        setTimeout(() => document.getElementById('phone').classList.remove('error'), 3000);
        return false;
    }

    // Check terms
    if (!document.getElementById('termsCheck')?.checked) {
        showToast('يرجى الموافقة على شروط الاستخدام', 'warning');
        return false;
    }

    return true;
}

// ===== SUBMIT AD =====
function submitAd() {
    if (!validateForm()) return;

    const title = document.getElementById('title').value.trim();
    const category = document.getElementById('category').value;
    const condition = document.getElementById('condition').value;
    const description = document.getElementById('description').value.trim();
    const price = parseFloat(document.getElementById('price').value) || 0;
    const location = document.getElementById('location').value.trim();
    const sellerName = document.getElementById('sellerName').value.trim();
    const phone = document.getElementById('phone').value.trim();

    const listing = {
        id: generateId(),
        title,
        category,
        condition,
        description,
        price,
        location,
        sellerName,
        phone,
        images: uploadedImages,
        date: new Date().toISOString(),
        isDemo: false
    };

    // Save to localStorage
    saveListing(listing);

    // Show success
    showSuccessScreen(listing);
}

// ===== SHOW SUCCESS SCREEN =====
function showSuccessScreen(listing) {
    const mainForm = document.getElementById('mainForm');
    const successSection = document.getElementById('successSection');

    if (mainForm) mainForm.classList.add('hidden');
    if (successSection) successSection.classList.remove('hidden');

    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Trigger confetti effect
    launchConfetti();
}

// ===== CONFETTI EFFECT =====
function launchConfetti() {
    const colors = ['#1a3a6b', '#ff6b35', '#25d366', '#f59e0b', '#8b5cf6'];
    for (let i = 0; i < 80; i++) {
        const el = document.createElement('div');
        el.style.cssText = `
            position:fixed;
            width:${Math.random() * 10 + 5}px;
            height:${Math.random() * 10 + 5}px;
            background:${colors[Math.floor(Math.random() * colors.length)]};
            border-radius:${Math.random() > 0.5 ? '50%' : '2px'};
            top:-20px;
            left:${Math.random() * 100}vw;
            opacity:1;
            z-index:9999;
            pointer-events:none;
            animation: confettiFall ${Math.random() * 2 + 1.5}s ease ${Math.random() * 1}s forwards;
        `;
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 3500);
    }

    // Add animation
    if (!document.getElementById('confettiStyle')) {
        const style = document.createElement('style');
        style.id = 'confettiStyle';
        style.textContent = `
            @keyframes confettiFall {
                0% { transform: translateY(0) rotate(0deg); opacity: 1; }
                100% { transform: translateY(100vh) rotate(${Math.random() * 720}deg); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }
}

// ===== ADD ANOTHER AD =====
function addAnotherAd() {
    const mainForm = document.getElementById('mainForm');
    const successSection = document.getElementById('successSection');

    if (mainForm) mainForm.classList.remove('hidden');
    if (successSection) successSection.classList.add('hidden');

    // Reset form
    ['title', 'category', 'condition', 'description', 'price', 'location', 'sellerName', 'phone'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });

    uploadedImages = [];
    renderImagePreviews();
    updateProgress();

    if (document.getElementById('termsCheck')) {
        document.getElementById('termsCheck').checked = false;
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
}
