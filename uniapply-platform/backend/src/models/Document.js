const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Document = sequelize.define('Document', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    applicationId: {
        type: DataTypes.UUID,
        allowNull: false,
    },
    type: {
        type: DataTypes.STRING, // e.g., 'AADHAR', 'MARKSHEET_10', 'MARKSHEET_12'
        allowNull: false,
    },
    url: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    verificationStatus: {
        type: DataTypes.ENUM('PENDING', 'VERIFIED', 'REJECTED', 'ISSUE_RAISED'),
        defaultValue: 'PENDING',
    },
    aiData: {
        type: DataTypes.JSONB, // Store extracted data from AI
        allowNull: true,
    },
    adminComments: {
        type: DataTypes.TEXT,
        allowNull: true,
    }
}, {
    timestamps: true,
});

module.exports = Document;
