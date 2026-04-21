const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        // Enable foreign keys
        db.run('PRAGMA foreign_keys = ON');

        // Create tables
        db.serialize(() => {
            db.run(`CREATE TABLE IF NOT EXISTS Users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL
            )`);
            
            db.run(`CREATE TABLE IF NOT EXISTS Cards (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                bank_name TEXT NOT NULL,
                card_name TEXT NOT NULL,
                card_type TEXT NOT NULL,
                reward_balance INTEGER DEFAULT 0,
                FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
            )`);

            db.run(`CREATE TABLE IF NOT EXISTS Benefits (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                card_id INTEGER NOT NULL,
                category TEXT NOT NULL,
                cashback_percent REAL DEFAULT 0,
                reward_points INTEGER DEFAULT 0,
                description TEXT,
                FOREIGN KEY (card_id) REFERENCES Cards(id) ON DELETE CASCADE
            )`);

            // NEW: Table for predefined cards
            db.run(`CREATE TABLE IF NOT EXISTS MasterCards (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                bank_name TEXT NOT NULL,
                card_name TEXT NOT NULL,
                card_type TEXT NOT NULL,
                points_value_in_inr REAL DEFAULT 0.25
            )`);

            // NEW: Table for predefined benefits
            db.run(`CREATE TABLE IF NOT EXISTS MasterBenefits (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                master_card_id INTEGER NOT NULL,
                category TEXT NOT NULL,
                cashback_percent REAL DEFAULT 0,
                reward_points INTEGER DEFAULT 0,
                description TEXT,
                FOREIGN KEY (master_card_id) REFERENCES MasterCards(id) ON DELETE CASCADE
            )`);

            // NEW: Table for daily offers
            db.run(`CREATE TABLE IF NOT EXISTS Offers (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                category TEXT NOT NULL,
                bank_name TEXT NOT NULL,
                title TEXT NOT NULL,
                description TEXT,
                expiry_date TEXT
            )`);
        });
    }
});

module.exports = db;
