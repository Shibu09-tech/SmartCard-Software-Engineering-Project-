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
        // Clear existing info if you run seed multiple times (Optional, but good practice for fresh seed)
        db.run('DELETE FROM Benefits');
        db.run('DELETE FROM Cards');
        db.run('DELETE FROM Users');

        // Insert Dummy Users
        db.run(`INSERT INTO Users (id, name, email, password_hash) VALUES (?, ?, ?, ?)`, 
            [1, 'John Doe', 'john@example.com', passwordHash1]);
        db.run(`INSERT INTO Users (id, name, email, password_hash) VALUES (?, ?, ?, ?)`, 
            [2, 'Academic Reviewer', 'evaluator@college.edu', passwordHash2]);

        // Insert Dummy Cards for User 1
        db.run(`INSERT INTO Cards (id, user_id, bank_name, card_name, card_type) VALUES (?, ?, ?, ?, ?)`, 
            [1, 1, 'Chase Bank', 'Sapphire Preferred', 'Credit']);
        db.run(`INSERT INTO Cards (id, user_id, bank_name, card_name, card_type) VALUES (?, ?, ?, ?, ?)`, 
            [2, 1, 'American Express', 'Blue Cash Preferred', 'Credit']);
        
        // Insert Dummy Cards for User 2 (Evaluator)
        db.run(`INSERT INTO Cards (id, user_id, bank_name, card_name, card_type) VALUES (?, ?, ?, ?, ?)`, 
            [3, 2, 'Capital One', 'SavorOne Cash', 'Credit']);
        db.run(`INSERT INTO Cards (id, user_id, bank_name, card_name, card_type) VALUES (?, ?, ?, ?, ?)`, 
            [4, 2, 'City Bank', 'Double Cash', 'Credit']);
        db.run(`INSERT INTO Cards (id, user_id, bank_name, card_name, card_type) VALUES (?, ?, ?, ?, ?)`, 
            [5, 2, 'Wells Fargo', 'Autograph Card', 'Credit']);

        // Insert Benefits for User 1 Cards
        db.run('INSERT INTO Benefits (card_id, category, cashback_percent, reward_points, description) VALUES (?, ?, ?, ?, ?)', 
            [1, 'Dining', 0, 3, '3X points on dining at restaurants']);
        db.run('INSERT INTO Benefits (card_id, category, cashback_percent, reward_points, description) VALUES (?, ?, ?, ?, ?)', 
            [1, 'Travel', 0, 5, '5X points on travel purchased through portal']);
        
        db.run('INSERT INTO Benefits (card_id, category, cashback_percent, reward_points, description) VALUES (?, ?, ?, ?, ?)', 
            [2, 'Fuel', 3, 0, '3% Cash Back at US gas stations']);
        db.run('INSERT INTO Benefits (card_id, category, cashback_percent, reward_points, description) VALUES (?, ?, ?, ?, ?)', 
            [2, 'Shopping', 6, 0, '6% Cash Back at US supermarkets']);

        // Insert Benefits for User 2 (Evaluator) Cards
        // Card 3: SavorOne
        db.run('INSERT INTO Benefits (card_id, category, cashback_percent, reward_points, description) VALUES (?, ?, ?, ?, ?)', 
            [3, 'Dining', 3, 0, '3% Cash Back on dining']);
        db.run('INSERT INTO Benefits (card_id, category, cashback_percent, reward_points, description) VALUES (?, ?, ?, ?, ?)', 
            [3, 'Shopping', 3, 0, '3% Cash Back on Entertainment & Groceries']);
        
        // Card 4: Double Cash
        db.run('INSERT INTO Benefits (card_id, category, cashback_percent, reward_points, description) VALUES (?, ?, ?, ?, ?)', 
            [4, 'Dining', 2, 0, '2% Cash Back on everything (1% on buy, 1% on pay)']);
        db.run('INSERT INTO Benefits (card_id, category, cashback_percent, reward_points, description) VALUES (?, ?, ?, ?, ?)', 
            [4, 'Online Payments', 2, 0, '2% base rate on online shopping']);
        db.run('INSERT INTO Benefits (card_id, category, cashback_percent, reward_points, description) VALUES (?, ?, ?, ?, ?)', 
            [4, 'Travel', 2, 0, '2% flat cash back everywhere']);

        // Card 5: Autograph
        db.run('INSERT INTO Benefits (card_id, category, cashback_percent, reward_points, description) VALUES (?, ?, ?, ?, ?)', 
            [5, 'Fuel', 0, 3, '3X points at gas stations']);
        db.run('INSERT INTO Benefits (card_id, category, cashback_percent, reward_points, description) VALUES (?, ?, ?, ?, ?)', 
            [5, 'Travel', 0, 3, '3X points on travel and transit']);

        console.log('Database seeded successfully!');
    });
}

seed();
