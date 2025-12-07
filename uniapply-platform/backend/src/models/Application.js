const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Application = sequelize.define('Application', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    studentId: {
        type: DataTypes.UUID,
        allowNull: false,
    },
    program: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    status: {
        type: DataTypes.ENUM('DRAFT', 'SUBMITTED', 'VERIFIED', 'ISSUE_RAISED', 'REJECTED'),
        defaultValue: 'DRAFT',
    },
    submissionDate: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
    },
    personalDetails: {
        type: DataTypes.JSONB, // Store comprehensive form data
        allowNull: true,
    }
}, {
    timestamps: true,
});

module.exports = Application;
