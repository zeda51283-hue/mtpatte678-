let currentView = 'menu';
let cart = JSON.parse(localStorage.getItem('lafat_cart')) || [];
let menuItems = [];
let storeSettings = {};
let aiMemory = [];

// Initialize
async function init() {
    console.log("Initializing Lafat App...");
    await fetchSettings();
    await fetchMenuItems();
    await fetchAITraining();
    
    renderMenu(menuItems);
    updateCartUI();
    applyTheme();

    // Hide Splash after 2.5 seconds, but keep the Entry Gateway visible
    setTimeout(() => {
        document.getElementById('splash-screen').classList.add('fade-out');
    }, 2500);
}

function enterAsCustomer() {
    document.getElementById('entry-gateway').classList.add('hidden');
    // Ensure we are on the menu view
    switchView('menu', document.querySelector('.bottom-nav .nav-item'));
}

// API Calls
async function fetchSettings() {
    try {
        const res = await fetch('/api/settings');
        storeSettings = await res.json();
    } catch (e) { console.error("Settings fetch failed"); }
}

async function fetchMenuItems() {
    try {
        const res = await fetch('/api/items');
        menuItems = await res.json();
    } catch (e) {
        // Fallback items for production demo
        menuItems = [
            { id: 1, name_ar: 'برجر عراقي كلاسيك', name_en: 'Iraqi Classic Burger', price: 4500, category: 'همبرجر', image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=400' },
            { id: 2, name_ar: 'بيتزا مارجريتا', name_en: 'Margherita Pizza', price: 7000, category: 'بيتزا', image_url: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=400' }
        ];
    }
}

async function fetchAITraining() {
    try {
        const res = await fetch('/api/ai-training');
        aiMemory = await res.json();
    } catch (e) { 
        aiMemory = [
            { question: 'ساعات العمل', answer: 'نحن نعمل من الساعة 10 صباحاً حتى 12 ليلاً.' },
            { question: 'التوصيل', answer: 'نعم، نوفر خدمة التوصيل لجميع مناطق السليمانية.' }
        ];
    }
}

// View Switching
function switchView(view, el) {
    document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
    el.classList.add('active');
    
    document.getElementById('menu-view').classList.add('hidden');
    document.getElementById('ai-view').classList.add('hidden');
    document.getElementById('settings-view').classList.add('hidden');
    
    document.getElementById(`${view}-view`).classList.remove('hidden');
    currentView = view;
}

// Menu Logic
function renderMenu(items) {
    const grid = document.getElementById('menu-grid');
    grid.innerHTML = '';
    
    items.forEach(item => {
        const card = document.createElement('div');
        card.className = 'food-card';
        card.innerHTML = `
            <img src="${item.image_url || 'https://via.placeholder.com/300'}" class="food-img" onclick="openProductModal(${item.id})">
            <div class="food-info">
                <div class="food-title">${item.name_ar}</div>
                <div class="food-price">${item.price.toLocaleString()} د.ع</div>
                <button class="add-btn" onclick="addToCart(${item.id})"><i class="fas fa-plus"></i></button>
            </div>
        `;
        grid.appendChild(card);
    });
}

function filterCategory(cat) {
    document.querySelectorAll('.category-pill').forEach(p => p.classList.remove('active'));
    event.target.classList.add('active');
    
    if (cat === 'all') {
        renderMenu(menuItems);
    } else {
        const filtered = menuItems.filter(i => i.category === cat);
        renderMenu(filtered);
    }
}

// Cart Logic
function addToCart(id) {
    const item = menuItems.find(i => i.id === id);
    const existing = cart.find(c => c.id === id);
    
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...item, quantity: 1 });
    }
    
    saveCart();
    updateCartUI();
    animateCartFAB();
}

function saveCart() {
    localStorage.setItem('lafat_cart', JSON.stringify(cart));
}

// Cart UI
function updateCartUI() {
    const count = cart.reduce((acc, curr) => acc + curr.quantity, 0);
    document.querySelector('.cart-count').textContent = count;
    
    const itemsContainer = document.getElementById('cart-items');
    itemsContainer.innerHTML = '';
    
    let total = 0;
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        itemsContainer.innerHTML += `
            <div class="cart-item glass">
                <div class="item-info">
                    <span>${item.name_ar}</span>
                    <small>${item.price.toLocaleString()} x ${item.quantity} د.ع</small>
                </div>
                <div class="item-actions">
                    <button onclick="changeQty(${item.id}, 1)">+</button>
                    <button onclick="changeQty(${item.id}, -1)">-</button>
                </div>
            </div>
        `;
    });
    
    document.getElementById('cart-total-amount').textContent = total.toLocaleString();
}

function changeQty(id, delta) {
    const item = cart.find(c => c.id === id);
    if (!item) return;
    
    item.quantity += delta;
    if (item.quantity <= 0) {
        cart = cart.filter(c => c.id !== id);
    }
    
    saveCart();
    updateCartUI();
}

function toggleCart() {
    document.getElementById('cart-sidebar').classList.toggle('open');
}

function animateCartFAB() {
    const fab = document.getElementById('cart-fab');
    if (fab) {
        fab.style.transform = 'scale(1.2)';
        setTimeout(() => fab.style.transform = 'scale(1)', 200);
    }
}

// AI Chat Logic (Modern Standard Arabic)
function sendMessage() {
    const input = document.getElementById('chat-input');
    if (!input) return;
    const msg = input.value.trim();
    if (!msg) return;
    
    addChatMessage(msg, 'user');
    input.value = '';
    
    // Simple response logic in Modern Standard Arabic
    setTimeout(() => {
        let response = "";
        const lowerMsg = msg.toLowerCase();

        if (lowerMsg.includes("أهلاً") || lowerMsg.includes("مرحباً") || lowerMsg.includes("سلام")) {
            response = "أهلاً بك في مطعم لفات سليمانية! كيف يمكنني مساعدتك اليوم؟";
        } else if (lowerMsg.includes("توصيل")) {
            response = "نعم، نحن نوفر خدمة التوصيل السريع لجميع مناطق السليمانية.";
        } else if (lowerMsg.includes("ساعات") || lowerMsg.includes("وقت") || lowerMsg.includes("متى")) {
            response = "نحن نعمل يومياً من الساعة العاشرة صباحاً حتى منتصف الليل.";
        } else if (lowerMsg.includes("سعر") || lowerMsg.includes("كم") || lowerMsg.includes("قائمة")) {
            response = "تتوفر لدينا تشكيلة متنوعة من البرجر والبيتزا والدونر. يمكنك تصفح القائمة في الرئيسية لرؤية كافة الأسعار.";
        } else {
            const dbMatch = aiMemory.find(m => msg.toLowerCase().includes(m.question.toLowerCase()));
            response = dbMatch ? dbMatch.answer : "عذراً، لم أفهم سؤالك تماماً. هل يمكنك إعادة صياغته؟ يمكنك سؤالي عن المنيو أو أوقات العمل.";
        }
        
        addChatMessage(response, 'bot');
    }, 800);
}

function addChatMessage(text, sender) {
    const container = document.getElementById('chat-messages');
    const div = document.createElement('div');
    div.className = `message ${sender}`;
    div.textContent = text;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
}

// WhatsApp Integration
function sendWhatsAppOrder() {
    if (cart.length === 0) return alert("السلة فارغة");
    
    const address = document.getElementById('cust-address').value;
    const phone = document.getElementById('cust-phone').value;
    
    if (!address || !phone) return alert("يرجى إدخال العنوان ورقم الهاتف");
    
    let text = `*طلب جديد من لفات سليمانية*\n\n`;
    text += `👤 *العميل:* ${phone}\n`;
    text += `📍 *العنوان:* ${address}\n\n`;
    text += `🍴 *الطلبات:*\n`;
    
    let total = 0;
    cart.forEach(item => {
        text += `- ${item.name_ar} (x${item.quantity}) = ${(item.price * item.quantity).toLocaleString()} د.ع\n`;
        total += item.price * item.quantity;
    });
    
    text += `\n💰 *المجموع:* ${total.toLocaleString()} د.ع`;
    
    const whatsappUrl = `https://wa.me/${storeSettings.whatsapp_number || '9647700000000'}?text=${encodeURIComponent(text)}`;
    window.open(whatsappUrl, '_blank');
}

function cancelOrder() {
    const whatsappUrl = `https://wa.me/${storeSettings.whatsapp_number || '9647700000000'}?text=${encodeURIComponent('أرغب في إلغاء طلبي، شكراً.')}`;
    window.open(whatsappUrl, '_blank');
}

// Theme Toggle
function toggleTheme() {
    const isDark = document.body.classList.toggle('dark-theme');
    document.body.classList.toggle('light-theme', !isDark);
    localStorage.setItem('lafat_theme', isDark ? 'dark' : 'light');
}

function applyTheme() {
    const theme = localStorage.getItem('lafat_theme') || 'dark';
    if (theme === 'light') toggleTheme();
}

// Admin Logic (Hidden)
let logoPressTimer;
const logo = document.getElementById('main-logo');
logo.onmousedown = () => logoPressTimer = setTimeout(showAdminLogin, 3000);
logo.onmouseup = () => clearTimeout(logoPressTimer);
logo.ontouchstart = () => logoPressTimer = setTimeout(showAdminLogin, 3000);
logo.ontouchend = () => clearTimeout(logoPressTimer);

function showAdminLogin() {
    document.getElementById('admin-login-modal').classList.add('open');
}

function closeAdminLogin() {
    document.getElementById('admin-login-modal').classList.remove('open');
}

async function attemptAdminLogin() {
    const passcode = document.getElementById('admin-pass-input').value;
    const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode })
    });
    
    if (res.ok) {
        window.location.href = 'admin.html';
    } else {
        alert("رمز خاطئ!");
    }
}

// Start
init();
