const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const multer = require('multer');
const path = require('path');
const cors = require('cors');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Database Setup
const db = new sqlite3.Database('./database.sqlite', (err) => {
    if (err) console.error('Database opening error:', err);
    else console.log('Connected to SQLite database.');
});

// Initialize Database Tables
db.serialize(() => {
    // Menu Items
    db.run(`CREATE TABLE IF NOT EXISTS items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name_ar TEXT, name_en TEXT, name_ku TEXT,
        description_ar TEXT, description_en TEXT, description_ku TEXT,
        price INTEGER, category TEXT, image_url TEXT
    )`);

    // Categories
    db.run(`CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name_ar TEXT, name_en TEXT, name_ku TEXT, icon TEXT
    )`);

    // Orders Management (New for Master Prompt)
    db.run(`CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_name TEXT,
        address TEXT,
        phone TEXT,
        items_json TEXT,
        total_price INTEGER,
        status TEXT DEFAULT 'Received',
        notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // AI Training (New for Master Prompt)
    db.run(`CREATE TABLE IF NOT EXISTS ai_training (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        question TEXT,
        answer TEXT
    )`);

    // Settings & Branding
    db.run(`CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT
    )`);

    // Default Settings
    const defaults = [
        ['restaurant_name', 'لفات سليمانية'],
        ['whatsapp_number', '9647700000000'],
        ['passcode', '6666'],
        ['theme_color', '#FF4D4D'],
        ['bg_image_customer', ''],
        ['bg_image_admin', '']
    ];
    defaults.forEach(([k, v]) => {
        db.run(`INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)`, [k, v]);
    });
});

// Multer for Uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = './public/uploads';
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage });

// API Endpoints

// Auth Logic
app.post('/api/admin/login', (req, res) => {
    const { passcode } = req.body;
    db.get("SELECT value FROM settings WHERE key = 'passcode'", (err, row) => {
        if (row && row.value === passcode) {
            res.json({ success: true });
        } else {
            res.status(401).json({ error: 'Unauthorized' });
        }
    });
});

// CRUD: Items
app.get('/api/items', (req, res) => {
    db.all("SELECT * FROM items", (err, rows) => res.json(rows));
});
app.post('/api/items', upload.single('image'), (req, res) => {
    const { name_ar, name_en, name_ku, price, category } = req.body;
    const img = req.file ? `/uploads/${req.file.filename}` : '';
    db.run(`INSERT INTO items (name_ar, name_en, name_ku, price, category, image_url) VALUES (?,?,?,?,?,?)`, 
    [name_ar, name_en, name_ku, price, category, img], function(err) {
        res.json({ id: this.lastID });
    });
});

app.delete('/api/items/:id', (req, res) => {
    const { id } = req.params;
    db.run("DELETE FROM items WHERE id = ?", id, function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

// CRUD: Categories
app.get('/api/categories', (req, res) => {
    db.all("SELECT * FROM categories", (err, rows) => res.json(rows));
});

// CRUD: Orders
app.post('/api/orders', (req, res) => {
    const { customer_name, address, phone, items_json, total_price, notes } = req.body;
    db.run(`INSERT INTO orders (customer_name, address, phone, items_json, total_price, notes) VALUES (?,?,?,?,?,?)`,
    [customer_name, address, phone, items_json, total_price, notes], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID });
    });
});

app.get('/api/orders', (req, res) => {
    db.all("SELECT * FROM orders ORDER BY created_at DESC", (err, rows) => res.json(rows));
});

app.put('/api/orders/:id/status', (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    db.run("UPDATE orders SET status = ? WHERE id = ?", [status, id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

app.delete('/api/orders/:id', (req, res) => {
    const { id } = req.params;
    db.run("DELETE FROM orders WHERE id = ?", id, function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

// Analytics
app.get('/api/analytics', (req, res) => {
    db.get("SELECT SUM(total_price) as total_sales, COUNT(*) as total_orders FROM orders", (err, row) => {
        // Mocking daily sales for the chart since we don't have enough data yet
        const mockDaily = [
            { day: 'Sat', sales: 45000 },
            { day: 'Sun', sales: 65000 },
            { day: 'Mon', sales: 30000 },
            { day: 'Tue', sales: 85000 },
            { day: 'Wed', sales: 50000 },
            { day: 'Thu', sales: 95000 },
            { day: 'Fri', sales: 120000 }
        ];
        res.json({
            total_sales: row ? (row.total_sales || 0) : 0,
            total_orders: row ? (row.total_orders || 0) : 0,
            daily: mockDaily
        });
    });
});

// Settings
app.get('/api/settings', (req, res) => {
    db.all("SELECT key, value FROM settings", (err, rows) => {
        const s = {};
        rows.forEach(r => s[r.key] = r.value);
        res.json(s);
    });
});

app.post('/api/settings', (req, res) => {
    const queries = Object.entries(req.body).map(([k, v]) => {
        return new Promise((resolve) => db.run("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)", [k, v], resolve));
    });
    Promise.all(queries).then(() => res.json({ success: true }));
});

// AI Training
app.get('/api/ai-training', (req, res) => {
    db.all("SELECT * FROM ai_training", (err, rows) => res.json(rows));
});
app.post('/api/ai-training', (req, res) => {
    const { question, answer } = req.body;
    db.run("INSERT INTO ai_training (question, answer) VALUES (?, ?)", [question, answer], function(err) {
        res.json({ id: this.lastID });
    });
});

app.listen(PORT, () => console.log(`Server at http://localhost:${PORT}`));
