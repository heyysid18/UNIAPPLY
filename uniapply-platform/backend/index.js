const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request Logger
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    console.log('Body:', req.body);
    next();
});

// Database Connection
const sequelize = require('./src/config/database');

const connectDB = async () => {
    try {
        await sequelize.authenticate();
        console.log('Database connected successfully.');

        // Disable foreign key checks for SQLite to allow schema updates
        await sequelize.query('PRAGMA foreign_keys = OFF;');
        await sequelize.sync({ alter: true }); // Updates schema 
        await sequelize.query('PRAGMA foreign_keys = ON;');

    } catch (error) {
        console.error('Unable to connect to the database:', error);
    }
};

// Routes
const authRoutes = require('./src/routes/authRoutes');
const applicationRoutes = require('./src/routes/applicationRoutes');
const documentRoutes = require('./src/routes/documentRoutes');
const ticketRoutes = require('./src/routes/ticketRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/tickets', ticketRoutes);

app.get('/', (req, res) => {
    res.send('Unified Application Portal API Running');
});

// Start Server
app.listen(port, async () => {
    await connectDB();
    console.log(`Server running on port ${port}`);
});

module.exports = { app, sequelize };
