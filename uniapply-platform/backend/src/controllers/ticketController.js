const db = require('../models');
const Ticket = db.Ticket;
const User = db.User;

exports.createTicket = async (req, res) => {
    try {
        const { subject, category, priority, description } = req.body;
        const userId = req.userId;

        const ticket = await Ticket.create({
            userId,
            subject,
            category,
            priority,
            description,
            status: 'Open'
        });

        res.status(201).json(ticket);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getTickets = async (req, res) => {
    try {
        const options = {
            include: [{ model: User, attributes: ['name', 'email'] }],
            order: [['createdAt', 'DESC']]
        };

        // If not admin, restrict to own tickets
        if (req.userRole !== 'admin') {
            options.where = { userId: req.userId };
        }

        const tickets = await Ticket.findAll(options);
        res.status(200).json(tickets);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateTicketStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const ticket = await Ticket.findByPk(id);
        if (!ticket) {
            return res.status(404).json({ message: "Ticket not found" });
        }

        ticket.status = status;
        await ticket.save();

        res.status(200).json(ticket);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
