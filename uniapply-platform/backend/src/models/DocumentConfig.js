const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const DocumentConfig = sequelize.define('DocumentConfig', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    type: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true, // e.g. 'PASSPORT', 'TRANSCRIPT'
    },
    fields: {
        type: DataTypes.JSONB,
        // Array of objects: [{ key: 'passport_number', label: 'Passport Number', type: 'text' }]
        allowNull: false,
        defaultValue: [],
    },
    description: {
        type: DataTypes.STRING,
        allowNull: true
    }
}, {
    timestamps: true,
});

module.exports = DocumentConfig;
