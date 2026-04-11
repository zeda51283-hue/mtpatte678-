const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');

db.serialize(() => {
    // Categories
    const categories = [
        ['🍔 همبرجر', 'Burgers', '🍔 بەرگر', 'fa-hamburger'],
        ['🍕 بيتزا', 'Pizza', '🍕 پیتزا', 'fa-pizza-slice'],
        ['🥙 دونر', 'Doner', '🥙 دۆنەر', 'fa-utensils'],
        ['🥤 مشروبات', 'Drinks', '🥤 خواردنەوە', 'fa-glass-whiskey'],
        ['🍛 أكلات عراقية', 'Iraqi Dishes', '🥘 کەباب', 'fa-bowl-food']
    ];

    categories.forEach(([ar, en, ku, icon]) => {
        db.run(`INSERT INTO categories (name_ar, name_en, name_ku, icon) VALUES (?, ?, ?, ?)`, [ar, en, ku, icon]);
    });

    // Items
    const items = [
        ['برجر لحم عراقي', 'Iraqi Beef Burger', 'بەرگری گۆشت', 'لحم طازج مع صوص لفات الخاص', 4500, 'همبرجر', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=400'],
        ['برجر دجاج كريسبي', 'Crispy Chicken Burger', 'بەرگری مریشک', 'دجاج مقرمش مع جبنة شيدر', 4000, 'همبرجر', 'https://images.unsplash.com/photo-1550547660-d9450f859349?q=80&w=400'],
        ['بيتزا سوبر سوبريم', 'Super Supreme Pizza', 'پیتزا سوپریم', 'تشكيلة خضروات ولحوم طازجة', 9000, 'بيتزا', 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=400'],
        ['قوزي عراقي', 'Iraqi Quzi', 'قۆزی پڵاو', 'لحم غنم مع رز برياني ومكسرات', 12000, 'واكلات عراقية', 'https://images.unsplash.com/photo-1541529086526-db283c563270?q=80&w=400']
    ];

    items.forEach(([ar, en, ku, desc, price, cat, img]) => {
        db.run(`INSERT INTO items (name_ar, name_en, name_ku, description_ar, price, category, image_url) VALUES (?,?,?,?,?,?,?)`,
        [ar, en, ku, desc, price, cat, img]);
    });

    // AI Training
    const ai = [
        ['ساعات العمل', 'نحن مفتوحون يومياً من الساعة 11:00 صباحاً حتى منتصف الليل.'],
        ['وين مكانكم', 'موقعنا في السليمانية، الشارع العام - بجانب معرض السيارات.'],
        ['عندكم توصيل', 'نعم، نوفر خدمة التوصيل السريع لجميع أحياء السليمانية.'],
        ['الاسعار', 'تبدأ أسعار اللفات من 3000 دينار عراقي والبيتزا من 6000 دينار عراقي.']
    ];

    ai.forEach(([q, a]) => {
        db.run(`INSERT INTO ai_training (question, answer) VALUES (?, ?)`, [q, a]);
    });

    console.log("Database seeded successfully!");
});
db.close();
