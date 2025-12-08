const sequelize = require('../config/database');
const User = require('./User');
const Application = require('./Application');
const Document = require('./Document');
const Ticket = require('./Ticket');
const InternalNote = require('./InternalNote');
const DocumentConfig = require('./DocumentConfig');

// Relationships
User.hasMany(Application, { foreignKey: 'studentId' });
Application.belongsTo(User, { foreignKey: 'studentId' });

Application.hasMany(Document, { foreignKey: 'applicationId' });
Document.belongsTo(Application, { foreignKey: 'applicationId' });

User.hasMany(Document, { foreignKey: 'studentId' });
Document.belongsTo(User, { foreignKey: 'studentId' });

User.hasMany(Ticket, { foreignKey: 'userId' });
Ticket.belongsTo(User, { foreignKey: 'userId' });

Application.hasMany(InternalNote, { foreignKey: 'applicationId' });
InternalNote.belongsTo(Application, { foreignKey: 'applicationId' });

User.hasMany(InternalNote, { foreignKey: 'adminId' });
InternalNote.belongsTo(User, { foreignKey: 'adminId' });

module.exports = {
    sequelize,
    User,
    Application,
    Document,
    Ticket,
    InternalNote,
    DocumentConfig
};
