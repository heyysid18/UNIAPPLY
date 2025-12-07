const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const InternalNote = sequelize.define('InternalNote', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    applicationId: {
        type: DataTypes.UUID,
        allowNull: false,
    },
    adminId: {
        type: DataTypes.UUID,
        allowNull: false,
    },
    content: {
        type: DataTypes.TEXT,
        allowNull: false,
    }
}, {
    timestamps: true,
});

module.exports = InternalNote;
