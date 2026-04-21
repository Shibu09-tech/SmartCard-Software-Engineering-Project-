const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const cardsRoutes = require('./routes/cards');
const benefitsRoutes = require('./routes/benefits');
const recommendationRoutes = require('./routes/recommendation');
const offersRoutes = require('./routes/offers');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/cards', cardsRoutes);
app.use('/api/benefits', benefitsRoutes);
app.use('/api/recommendation', recommendationRoutes);
app.use('/api/offers', offersRoutes);

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
