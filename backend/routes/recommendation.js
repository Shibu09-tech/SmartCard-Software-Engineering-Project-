const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const db = require('../database');
const auth = require('../middleware/auth');

// @route   POST api/recommendation
// @desc    Get card recommendation based on category and amount
// @access  Private
router.post('/', [auth, [
    body('category', 'Category is required').isIn(['Fuel', 'Shopping', 'Dining', 'Travel', 'Online Payments']),
    body('amount', 'Amount must be a number').isNumeric()
]], (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { category, amount } = req.body;

    // Fetch all cards and their benefits for this category for the logged-in user
    const query = `
        SELECT Cards.id as card_id, Cards.bank_name, Cards.card_name, Cards.card_type,
               Benefits.cashback_percent, Benefits.reward_points, Benefits.description
        FROM Cards
        JOIN Benefits ON Cards.id = Benefits.card_id
        WHERE Cards.user_id = ? AND Benefits.category = ?
    `;

    db.all(query, [req.user.id, category], (err, rows) => {
        if (err) return res.status(500).json({ error: 'Server error' });

        if (!rows || rows.length === 0) {
            return res.json({
                message: "No specific benefits found for this category.",
                recommended_card: null,
                comparison: []
            });
        }

        // Rule-based logic: calculate monetary value of benefits
        // We assume 1 reward point = $0.01 for comparison simplicity (or ₹0.25, but 0.01 is standard abstract value)
        const pointValue = 0.01; 

        const comparison = rows.map(row => {
            const cashbackValue = (row.cashback_percent / 100) * amount;
            // Reward points usually accrue per $100 or specific amount. We'll simply calculate:
            // (amount / 100) * reward_points * pointValue
            const pointsValue = (amount / 100) * row.reward_points * pointValue;
            
            const totalEstimatedValue = cashbackValue + pointsValue;
            
            let explanation = '';
            if (row.cashback_percent > 0) explanation += `${row.cashback_percent}% cashback. `;
            if (row.reward_points > 0) explanation += `${row.reward_points} pts per 100 spent. `;

            return {
                ...row,
                cashbackValue,
                pointsValue,
                totalEstimatedValue,
                explanation: explanation.trim()
            };
        });

        // Find the card with the maximum value
        comparison.sort((a, b) => b.totalEstimatedValue - a.totalEstimatedValue);
        const recommendedCard = comparison[0];

        res.json({
            recommended_card: recommendedCard,
            comparison: comparison // Return the sorted list for comparison feature
        });
    });
});

module.exports = router;
