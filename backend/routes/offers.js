const express = require('express');
const router = express.Router();
const db = require('../database');

// @route   GET api/offers
// @desc    Get all daily offers
// @access  Public
router.get('/', (req, res) => {
    db.all(`SELECT * FROM Offers ORDER BY expiry_date ASC`, [], (err, offers) => {
        if (err) {
            return res.status(500).json({ error: 'Server error' });
        }
        res.json(offers);
    });
});

module.exports = router;
