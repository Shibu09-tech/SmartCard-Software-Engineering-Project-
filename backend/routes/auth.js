const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const db = require('../database');

// @route   POST api/auth/register
// @desc    Register user
// @access  Public
router.post('/register', [
    body('name', 'Name is required').not().isEmpty(),
    body('email', 'Please include a valid email').isEmail(),
    body('password', 'Please enter a password with 6 or more characters').isLength({ min: 6 })
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, password } = req.body;

    try {
        // Check if user exists
        db.get(`SELECT * FROM Users WHERE email = ?`, [email], async (err, row) => {
            if (err) {
                return res.status(500).json({ error: 'Server error' });
            }
            if (row) {
                return res.status(400).json({ errors: [{ msg: 'User already exists' }] });
            }

            // Hash password
            const salt = await bcrypt.genSalt(10);
            const password_hash = await bcrypt.hash(password, salt);

            // Save user
            db.run(`INSERT INTO Users (name, email, password_hash) VALUES (?, ?, ?)`, 
                [name, email, password_hash], 
                function(err) {
                    if (err) {
                        return res.status(500).json({ error: 'Server error' });
                    }
                    
                    const payload = {
                        user: { id: this.lastID }
                    };

                    jwt.sign(
                        payload, 
                        process.env.JWT_SECRET || 'secret', 
                        { expiresIn: '5 days' },
                        (err, token) => {
                            if (err) throw err;
                            res.json({ token, user: { id: this.lastID, name, email } });
                        }
                    );
                }
            );
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   POST api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post('/login', [
    body('email', 'Please include a valid email').isEmail(),
    body('password', 'Password is required').exists()
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    try {
        db.get(`SELECT * FROM Users WHERE email = ?`, [email], async (err, user) => {
            if (err) {
                return res.status(500).json({ error: 'Server error' });
            }
            if (!user) {
                return res.status(400).json({ errors: [{ msg: 'Invalid Credentials' }] });
            }

            const isMatch = await bcrypt.compare(password, user.password_hash);
            if (!isMatch) {
                return res.status(400).json({ errors: [{ msg: 'Invalid Credentials' }] });
            }

            const payload = {
                user: { id: user.id }
            };

            jwt.sign(
                payload, 
                process.env.JWT_SECRET || 'secret', 
                { expiresIn: '5 days' },
                (err, token) => {
                    if (err) throw err;
                    res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
                }
            );
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   GET api/auth/me
// @desc    Get user data
// @access  Private
const auth = require('../middleware/auth');
router.get('/me', auth, (req, res) => {
    db.get(`SELECT id, name, email FROM Users WHERE id = ?`, [req.user.id], (err, user) => {
        if (err) {
            return res.status(500).json({ error: 'Server error' });
        }
        res.json(user);
    });
});

module.exports = router;
