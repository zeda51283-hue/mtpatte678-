let currentSection = 'overview';
let orders = [];
let items = [];
let settings = {};

// Initialize
async function initAdmin() {
    console.log("Admin Dashboard Loading...");
    await fetchAnalytics();
    await fetchOrders();
    await fetchItems();
    await fetchSettings();
}

// Analytics & Charts
async function fetchAnalytics() {
    const res = await fetch('/api/analytics');
    const data = await res.json();
    document.getElementById('stat-sales').textContent = `${(data.total_sales || 0).toLocaleString()} د.ع`;
    document.getElementById('stat-orders').textContent = data.total_orders || 0;
    
    renderSalesChart(data.daily || [
        { day: 'Sat', sales: 45000 },
        { day: 'Sun', sales: 65000 },
        { day: 'Mon', sales: 30000 },
        { day: 'Tue', sales: 85000 },
        { day: 'Wed', sales: 50000 },
        { day: 'Thu', sales: 95000 },
        { day: 'Fri', sales: 120000 }
    ]);
}

function renderSalesChart(data) {
    const container = document.getElementById('sales-chart');
    if (!container) return;
    container.innerHTML = '';
    
    const maxSales = Math.max(...data.map(d => d.sales));
    
    data.forEach(d => {
        const height = (d.sales / maxSales) * 100;
        container.innerHTML += `
            <div class="chart-bar" style="height: ${height}%">
                <div class="chart-label">${TranslateDay(d.day)}</div>
            </div>
        `;
    });
}

function TranslateDay(day) {
    const days = { 'Sat': 'سبت', 'Sun': 'أحد', 'Mon': 'اثنين', 'Tue': 'ثلاثاء', 'Wed': 'أربعاء', 'Thu': 'خميس', 'Fri': 'جمعة' };
    return days[day] || day;
}

async function fetchOrders() {
    const res = await fetch('/api/orders');
    orders = await res.json();
    renderOrders();
}

async function fetchItems() {
    const res = await fetch('/api/items');
    items = await res.json();
    renderItemsAdmin();
}

async function fetchSettings() {
    const res = await fetch('/api/settings');
    settings = await res.json();
    document.getElementById('brand-name').value = settings.restaurant_name || '';
    document.getElementById('brand-whatsapp').value = settings.whatsapp_number || '';
    document.getElementById('brand-color').value = settings.theme_color || '#FF4D4D';
}

// UI Rendering
function showSection(section) {
    document.querySelectorAll('.admin-section').forEach(s => s.classList.add('hidden'));
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    
    const target = document.getElementById(section);
    if (!target) return;
    target.classList.remove('hidden');
    event.currentTarget.classList.add('active');
    currentSection = section;
}

function renderOrders() {
    const list = document.getElementById('orders-list');
    list.innerHTML = '';
    orders.forEach(order => {
        const statusColors = { 'Received': '#FFD700', 'Preparing': '#1E90FF', 'Delivered': '#32CD32' };
        const statusColor = statusColors[order.status] || '#888';
        
        list.innerHTML += `
            <tr>
                <td>#${order.id}</td>
                <td>${order.customer_name || 'N/A'}</td>
                <td>${order.address || 'N/A'}</td>
                <td>${order.total_price.toLocaleString()} د.ع</td>
                <td><span class="status-badge" style="background: ${statusColor}; padding: 4px 8px; border-radius: 4px; font-size: 0.8rem; color: #000; font-weight: bold;">${TranslateStatus(order.status)}</span></td>
                <td>
                    <button class="btn-action" onclick="updateOrderStatus(${order.id}, 'Preparing')">تجهيز</button>
                    <button class="btn-action" onclick="updateOrderStatus(${order.id}, 'Delivered')">تم التوصيل</button>
                    <button class="btn-action" style="background: #ff4d4d;" onclick="deleteOrder(${order.id})"><i class="fas fa-trash"></i></button>
                </td>
            </tr>
        `;
    });
}

function TranslateStatus(status) {
    const statuses = { 'Received': 'تم الاستلام', 'Preparing': 'قيد التجهيز', 'Delivered': 'تم التوصيل' };
    return statuses[status] || status;
}

function renderItemsAdmin() {
    const container = document.getElementById('items-admin');
    container.innerHTML = '';
    items.forEach(item => {
        container.innerHTML += `
            <div class="item-admin-card glass" style="display: flex; align-items: center; gap: 15px; padding: 15px; border-radius: 12px; margin-bottom: 10px;">
                <img src="${item.image_url || 'https://via.placeholder.com/50'}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 8px;">
                <div class="item-details" style="flex: 1;">
                    <strong style="display: block; font-size: 1.1rem;">${item.name_ar}</strong>
                    <p style="color: var(--text-secondary); margin-top: 5px;">${item.price.toLocaleString()} د.ع | ${item.category}</p>
                </div>
                <div class="item-actions">
                    <button class="btn-action" style="background: #ff4d4d;" onclick="deleteItem(${item.id})"><i class="fas fa-trash"></i></button>
                </div>
            </div>
        `;
    });
}

// Actions
async function saveBranding() {
    const updated = {
        restaurant_name: document.getElementById('brand-name').value,
        whatsapp_number: document.getElementById('brand-whatsapp').value,
        theme_color: document.getElementById('brand-color').value
    };
    
    const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
    });
    
    if (res.ok) alert("تم حفظ الإعدادات بنجاح");
}

async function updateOrderStatus(id, status) {
    const res = await fetch(`/api/orders/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
    });
    if (res.ok) fetchOrders();
}

async function deleteOrder(id) {
    if (!confirm("هل أنت متأكد من حذف هذا الطلب؟")) return;
    const res = await fetch(`/api/orders/${id}`, { method: 'DELETE' });
    if (res.ok) fetchOrders();
}

async function deleteItem(id) {
    if (!confirm("هل أنت متأكد من حذف هذه الوجبة؟")) return;
    const res = await fetch(`/api/items/${id}`, { method: 'DELETE' });
    if (res.ok) fetchItems();
}

function logout() {
    window.location.href = 'index.html';
}

// Modals
function openItemModal() {
    document.getElementById('admin-modal').classList.add('open');
}

function closeAdminModal() {
    document.getElementById('admin-modal').classList.remove('open');
}

document.getElementById('item-form').onsubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    // Simple mock post for now
    const res = await fetch('/api/items', {
        method: 'POST',
        body: formData
    });
    
    if (res.ok) {
        alert("تمت الإضافة بنجاح");
        closeAdminModal();
        fetchItems();
    }
};

initAdmin();
