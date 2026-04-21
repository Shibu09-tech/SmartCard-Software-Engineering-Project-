const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

async function seed() {
    console.log('Seeding database with dummy data...');
    
    // Hash password for dummy user
    const salt = await bcrypt.genSalt(10);
    const passwordHash1 = await bcrypt.hash('password123', salt);
    const passwordHash2 = await bcrypt.hash('academic2026', salt);

    db.serialize(() => {
        // Drop existing tables to ensure clean schema application
        db.run('DROP TABLE IF EXISTS Benefits');
        db.run('DROP TABLE IF EXISTS Cards');
        db.run('DROP TABLE IF EXISTS Users');
        db.run('DROP TABLE IF EXISTS MasterBenefits');
        db.run('DROP TABLE IF EXISTS MasterCards');
        db.run('DROP TABLE IF EXISTS Offers');

        // Create tables
        db.run(`CREATE TABLE Users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL
        )`);
        
        db.run(`CREATE TABLE Cards (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            bank_name TEXT NOT NULL,
            card_name TEXT NOT NULL,
            card_type TEXT NOT NULL,
            reward_balance INTEGER DEFAULT 0,
            FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
        )`);

        db.run(`CREATE TABLE Benefits (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            card_id INTEGER NOT NULL,
            category TEXT NOT NULL,
            cashback_percent REAL DEFAULT 0,
            reward_points INTEGER DEFAULT 0,
            description TEXT,
            FOREIGN KEY (card_id) REFERENCES Cards(id) ON DELETE CASCADE
        )`);

        db.run(`CREATE TABLE MasterCards (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            bank_name TEXT NOT NULL,
            card_name TEXT NOT NULL,
            card_type TEXT NOT NULL,
            points_value_in_inr REAL DEFAULT 0.25
        )`);

        db.run(`CREATE TABLE MasterBenefits (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            master_card_id INTEGER NOT NULL,
            category TEXT NOT NULL,
            cashback_percent REAL DEFAULT 0,
            reward_points INTEGER DEFAULT 0,
            description TEXT,
            FOREIGN KEY (master_card_id) REFERENCES MasterCards(id) ON DELETE CASCADE
        )`);

        db.run(`CREATE TABLE Offers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            category TEXT NOT NULL,
            bank_name TEXT NOT NULL,
            title TEXT NOT NULL,
            description TEXT,
            expiry_date TEXT
        )`);

        // Insert Master Cards
        const masterCards = [
            [1, 'HDFC Bank', 'Millennia', 'Credit', 1.0],
            [2, 'SBI Card', 'SimplyClick', 'Credit', 0.25],
            [3, 'ICICI Bank', 'Amazon Pay', 'Credit', 1.0],
            [4, 'Axis Bank', 'Ace', 'Credit', 1.0],
            [5, 'American Express', 'Gold Card', 'Credit', 0.4],
            [6, 'Chase Bank', 'Sapphire Preferred', 'Credit', 1.25],
            [7, 'HDFC Bank', 'Regalia Gold', 'Credit', 0.5],
            [8, 'HDFC Bank', 'Infinia', 'Credit', 1.0],
            [9, 'Axis Bank', 'Magnus', 'Credit', 0.4],
            [10, 'Axis Bank', 'Atlas', 'Credit', 1.0],
            [11, 'SBI Card', 'Elite', 'Credit', 0.25],
            [12, 'ICICI Bank', 'Sapphiro', 'Credit', 0.25],
            [13, 'Amex', 'Platinum Travel', 'Credit', 0.5],
            [14, 'Axis Bank', 'Flipkart Axis', 'Credit', 1.0],
            [15, 'SBI Card', 'Cashback', 'Credit', 1.0]
        ];

        masterCards.forEach(card => {
            db.run(`INSERT INTO MasterCards (id, bank_name, card_name, card_type, points_value_in_inr) VALUES (?, ?, ?, ?, ?)`, card);
        });

        // Insert Master Benefits
        const masterBenefits = [
            [1, 'Online Payments', 5, 0, '5% Cashback on Amazon, Flipkart, Myntra, Swiggy, Zomato'],
            [1, 'Shopping', 1, 0, '1% Cashback on all other spends'],
            [2, 'Online Payments', 0, 10, '10X Reward Points on partner brands'],
            [3, 'Shopping', 5, 0, '5% Cashback on Amazon.in (Prime)'],
            [4, 'Fuel', 4, 0, '4% Cashback on Bill payments via GPay'],
            [5, 'Online Payments', 0, 5, '5X Reward Points via Reward Multiplier'],
            [6, 'Dining', 0, 3, '3X points on dining'],
            [7, 'Travel', 0, 4, '4X points on Flight & Hotel bookings'],
            [7, 'Dining', 0, 4, '4X points on Marks & Spencers, Myntra, Nykaa, Reliance Digital'],
            [8, 'Travel', 0, 5, '5X points on all spends via SmartBuy'],
            [8, 'Dining', 0, 2, '2X points on dining at stand-alone restaurants'],
            [9, 'Travel', 0, 12, '12 EDGE Reward Points for every Rs. 200 spent'],
            [9, 'Dining', 0, 25, '25% off on EazyDiner'],
            [10, 'Travel', 0, 5, '5 EDGE Miles per Rs. 100 spent on Flights & Hotels'],
            [11, 'Dining', 0, 10, '10 Reward Points per Rs. 100 on Dining, Departmental stores'],
            [12, 'Travel', 0, 4, '4 Reward Points per Rs. 100 on International spends'],
            [13, 'Travel', 0, 1, '1 Membership Reward Point for every Rs. 50 spent'],
            [14, 'Shopping', 5, 0, '5% Cashback on Flipkart, Myntra'],
            [15, 'Online Payments', 5, 0, '5% Cashback on all online spends']
        ];

        masterBenefits.forEach(benefit => {
            db.run(`INSERT INTO MasterBenefits (master_card_id, category, cashback_percent, reward_points, description) VALUES (?, ?, ?, ?, ?)`, benefit);
        });

        // Insert Offers
        const dailyOffers = [
            ['Aviation', 'American Express', 'Indigo Flight Offer', '10% off on 6E Add-ons + 5X Points', '2026-05-30'],
            ['Dining', 'HDFC Bank', 'Zomato Dining', 'BOGO on partner restaurants via Swiggy Dineout', '2026-04-30'],
            ['Shopping', 'SBI Card', 'Amazon Grocery', '10% instant discount on Amazon Fresh', '2026-04-15'],
            ['Travel', 'Axis Bank', 'MMT Flight Sale', 'Flat Rs. 2000 off on International flights', '2026-04-20'],
            ['Dining', 'ICICI Bank', 'EazyDiner Prime', 'Up to 50% discount on 2000+ restaurants', '2026-06-01']
        ];

        dailyOffers.forEach(offer => {
            db.run(`INSERT INTO Offers (category, bank_name, title, description, expiry_date) VALUES (?, ?, ?, ?, ?)`, offer);
        });

        // Insert Dummy Users
        db.run(`INSERT INTO Users (id, name, email, password_hash) VALUES (?, ?, ?, ?)`, 
            [1, 'John Doe', 'john@example.com', passwordHash1]);
        db.run(`INSERT INTO Users (id, name, email, password_hash) VALUES (?, ?, ?, ?)`, 
            [2, 'Academic Reviewer', 'evaluator@college.edu', passwordHash2]);
        
        // Insert Cards for User 1
        db.run(`INSERT INTO Cards (id, user_id, bank_name, card_name, card_type, reward_balance) VALUES (?, ?, ?, ?, ?, ?)`, 
            [1, 1, 'HDFC Bank', 'Millennia', 'Credit', 4500]);
        db.run(`INSERT INTO Cards (id, user_id, bank_name, card_name, card_type, reward_balance) VALUES (?, ?, ?, ?, ?, ?)`, 
            [2, 1, 'American Express', 'Gold Card', 'Credit', 12500]);
        
        // Insert Cards for User 2 (Evaluator)
        db.run(`INSERT INTO Cards (id, user_id, bank_name, card_name, card_type) VALUES (?, ?, ?, ?, ?)`, 
            [3, 2, 'Capital One', 'SavorOne Cash', 'Credit']);
        db.run(`INSERT INTO Cards (id, user_id, bank_name, card_name, card_type) VALUES (?, ?, ?, ?, ?)`, 
            [4, 2, 'City Bank', 'Double Cash', 'Credit']);

        // Insert Benefits for User 1 Cards
        db.run('INSERT INTO Benefits (card_id, category, cashback_percent, reward_points, description) VALUES (?, ?, ?, ?, ?)', 
            [1, 'Online Payments', 5, 0, '5% Cashback on Amazon, Flipkart, Myntra, Swiggy, Zomato']);
        db.run('INSERT INTO Benefits (card_id, category, cashback_percent, reward_points, description) VALUES (?, ?, ?, ?, ?)', 
            [1, 'Shopping', 1, 0, '1% Cashback on all other spends']);
        
        db.run('INSERT INTO Benefits (card_id, category, cashback_percent, reward_points, description) VALUES (?, ?, ?, ?, ?)', 
            [2, 'Online Payments', 0, 5, '5X Reward Points via Reward Multiplier']);

        console.log('Database seeded successfully!');
    });
}

seed();
