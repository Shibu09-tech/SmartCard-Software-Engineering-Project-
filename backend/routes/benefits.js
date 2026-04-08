const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const db = require('../database');
const auth = require('../middleware/auth');

// @route   GET api/benefits/:card_id
// @desc    Get all benefits for a specific card
// @access  Private
router.get('/:card_id', auth, (req, res) => {
    // First ensure the card belongs to user
    db.get(`SELECT * FROM Cards WHERE id = ? AND user_id = ?`, [req.params.card_id, req.user.id], (err, card) => {
        if (err) return res.status(500).json({ error: 'Server error' });
        if (!card) return res.status(404).json({ error: 'Card not found or not authorized' });

        db.all(`SELECT * FROM Benefits WHERE card_id = ?`, [req.params.card_id], (err, benefits) => {
            if (err) return res.status(500).json({ error: 'Server error' });
            res.json(benefits);
        });
    });
});

// @route   POST api/benefits/:card_id
// @desc    Add benefit to a card
// @access  Private
router.post('/:card_id', [auth, [
    body('category', 'Category is required').isIn(['Fuel', 'Shopping', 'Dining', 'Travel', 'Online Payments']),
    body('cashback_percent').isNumeric().optional(),
    body('reward_points').isNumeric().optional(),
    body('description').optional()
]], (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { category, cashback_percent = 0, reward_points = 0, description = '' } = req.body;

    // First ensure the card belongs to user
    db.get(`SELECT * FROM Cards WHERE id = ? AND user_id = ?`, [req.params.card_id, req.user.id], (err, card) => {
        if (err) return res.status(500).json({ error: 'Server error' });
        if (!card) return res.status(404).json({ error: 'Card not found or not authorized' });

        db.run(
            `INSERT INTO Benefits (card_id, category, cashback_percent, reward_points, description) VALUES (?, ?, ?, ?, ?)`,
            [req.params.card_id, category, cashback_percent, reward_points, description],
            function(err) {
                if (err) return res.status(500).json({ error: 'Server error' });
                res.json({
                    id: this.lastID,
                    card_id: req.params.card_id,
                    category,
                    cashback_percent,
                    reward_points,
                    description
                });
            }
        );
    });
});

// @route   DELETE api/benefits/:id
// @desc    Delete a benefit
// @access  Private
router.delete('/:id', auth, (req, res) => {
    // Need to verify the benefit belongs to a card owned by user
    db.get(
        `SELECT Benefits.*, Cards.user_id FROM Benefits JOIN Cards ON Benefits.card_id = Cards.id WHERE Benefits.id = ?`, 
        [req.params.id], 
        (err, row) => {
            if (err) return res.status(500).json({ error: 'Server error' });
            if (!row) return res.status(404).json({ error: 'Benefit not found' });
            if (row.user_id !== req.user.id) return res.status(401).json({ error: 'Not authorized' });

            db.run(`DELETE FROM Benefits WHERE id = ?`, [req.params.id], function(err) {
                if (err) return res.status(500).json({ error: 'Server error' });
                res.json({ msg: 'Benefit deleted successfully' });
            });
        }
    );
});

module.exports = router;
