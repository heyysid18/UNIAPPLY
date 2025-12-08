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
        allowNull: true,
    },
    studentId: {
        type: DataTypes.UUID,
        allowNull: true, // Allow null temporarily for migration if needed, otherwise false. 
        // Setting to true to avoid "column cannot be null" error on existing rows during alter
    },
    type: {
        type: DataTypes.STRING,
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
        type: DataTypes.JSONB,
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
