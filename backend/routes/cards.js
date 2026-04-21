const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const db = require('../database');
const auth = require('../middleware/auth');

// @route   GET api/cards/master
// @desc    Get all predefined cards
// @access  Public (or Private, assuming Public for now to help users see what's available)
router.get('/master', (req, res) => {
    db.all(`SELECT * FROM MasterCards ORDER BY bank_name, card_name`, [], (err, masterCards) => {
        if (err) {
            return res.status(500).json({ error: 'Server error' });
        }
        res.json(masterCards);
    });
});

// @route   GET api/cards
// @desc    Get all cards for logged in user
// @access  Private
router.get('/', auth, (req, res) => {
    db.all(`SELECT * FROM Cards WHERE user_id = ?`, [req.user.id], (err, cards) => {
        if (err) {
            return res.status(500).json({ error: 'Server error' });
        }
        res.json(cards);
    });
});

// @route   POST api/cards
// @desc    Add new card
// @access  Private
router.post('/', [auth, [
    body('bank_name', 'Bank name is required').not().isEmpty(),
    body('card_name', 'Card name is required').not().isEmpty(),
    body('card_type', 'Card type must be Credit or Debit').isIn(['Credit', 'Debit'])
]], (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { bank_name, card_name, card_type, master_card_id } = req.body;

    db.run(
        `INSERT INTO Cards (user_id, bank_name, card_name, card_type) VALUES (?, ?, ?, ?)`,
        [req.user.id, bank_name, card_name, card_type],
        function(err) {
            if (err) {
                return res.status(500).json({ error: 'Server error' });
            }
            const cardId = this.lastID;

            // If a master_card_id was provided, copy benefits
            if (master_card_id) {
                db.all(`SELECT * FROM MasterBenefits WHERE master_card_id = ?`, [master_card_id], (err, benefits) => {
                    if (err) {
                        console.error('Error fetching master benefits:', err);
                        return res.json({ id: cardId, user_id: req.user.id, bank_name, card_name, card_type, warning: 'Failed to auto-populate benefits' });
                    }

                    if (benefits.length > 0) {
                        const stmt = db.prepare(`INSERT INTO Benefits (card_id, category, cashback_percent, reward_points, description) VALUES (?, ?, ?, ?, ?)`);
                        benefits.forEach(b => {
                            stmt.run([cardId, b.category, b.cashback_percent, b.reward_points, b.description]);
                        });
                        stmt.finalize();
                    }
                    res.json({ id: cardId, user_id: req.user.id, bank_name, card_name, card_type, benefits_added: benefits.length });
                });
            } else {
                res.json({ id: cardId, user_id: req.user.id, bank_name, card_name, card_type });
            }
        }
    );
});

// @route   PUT api/cards/:id
// @desc    Update card
// @access  Private
router.put('/:id', [auth, [
    body('bank_name', 'Bank name is required').not().isEmpty(),
    body('card_name', 'Card name is required').not().isEmpty(),
    body('card_type', 'Card type must be Credit or Debit').isIn(['Credit', 'Debit'])
]], (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { bank_name, card_name, card_type } = req.body;

    // Check if card exists and belongs to user
    db.get(`SELECT * FROM Cards WHERE id = ?`, [req.params.id], (err, card) => {
        if (err) return res.status(500).json({ error: 'Server error' });
        if (!card) return res.status(404).json({ error: 'Card not found' });
        if (card.user_id !== req.user.id) return res.status(401).json({ error: 'Not authorized' });

        db.run(
            `UPDATE Cards SET bank_name = ?, card_name = ?, card_type = ? WHERE id = ?`,
            [bank_name, card_name, card_type, req.params.id],
            function(err) {
                if (err) return res.status(500).json({ error: 'Server error' });
                res.json({ id: req.params.id, user_id: req.user.id, bank_name, card_name, card_type });
            }
        );
    });
});

// @route   DELETE api/cards/:id
// @desc    Delete card
// @access  Private
router.delete('/:id', auth, (req, res) => {
    db.get(`SELECT * FROM Cards WHERE id = ?`, [req.params.id], (err, card) => {
        if (err) return res.status(500).json({ error: 'Server error' });
        if (!card) return res.status(404).json({ error: 'Card not found' });
        if (card.user_id !== req.user.id) return res.status(401).json({ error: 'Not authorized' });

        db.run(`DELETE FROM Cards WHERE id = ?`, [req.params.id], function(err) {
            if (err) return res.status(500).json({ error: 'Server error' });
            res.json({ msg: 'Card deleted successfully' });
        });
    });
});

// @route   PATCH api/cards/:id/reward
// @desc    Update reward balance
// @access  Private
router.patch('/:id/reward', auth, (req, res) => {
    const { reward_balance } = req.body;

    db.get(`SELECT * FROM Cards WHERE id = ?`, [req.params.id], (err, card) => {
        if (err) return res.status(500).json({ error: 'Server error' });
        if (!card) return res.status(404).json({ error: 'Card not found' });
        if (card.user_id !== req.user.id) return res.status(401).json({ error: 'Not authorized' });

        db.run(
            `UPDATE Cards SET reward_balance = ? WHERE id = ?`,
            [reward_balance, req.params.id],
            function(err) {
                if (err) return res.status(500).json({ error: 'Server error' });
                res.json({ id: req.params.id, reward_balance });
            }
        );
    });
});

module.exports = router;
