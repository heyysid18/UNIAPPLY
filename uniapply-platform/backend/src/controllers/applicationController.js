const db = require('../models');
const Application = db.Application;
const Document = db.Document;

exports.createApplication = async (req, res) => {
    try {
        const { program, personalDetails } = req.body;
        const studentId = req.userId; // From auth middleware

        // Check if open application exists for this program? (Optional rule)

        const application = await Application.create({
            studentId,
            program,
            personalDetails,
            status: 'DRAFT'
        });

        res.status(201).json(application);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getMyApplications = async (req, res) => {
    try {
        const applications = await Application.findAll({
            where: { studentId: req.userId },
            include: [Document]
        });
        res.status(200).json(applications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getApplicationById = async (req, res) => {
    try {
        const { id } = req.params;
        console.log(`[DEBUG] getApplicationById called with ID: ${id}`);
        let includeOptions = [Document];

        // If admin, include InternalNotes and User
        if (req.userRole === 'admin') {
            includeOptions.push({
                model: db.InternalNote,
                include: [{ model: db.User, attributes: ['name'] }]
            });
            includeOptions.push({ model: db.User, attributes: ['name', 'email'] });
        }

        const application = await Application.findByPk(id, { include: includeOptions });

        if (!application) return res.status(404).json({ message: "Application not found" });

        // Access control: only owner or admin
        if (req.userRole !== 'admin' && application.studentId !== req.userId) {
            return res.status(403).json({ message: "Access denied" });
        }

        res.status(200).json(application);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.submitApplication = async (req, res) => {
    try {
        const { id } = req.params;
        const application = await Application.findByPk(id);

        if (!application) return res.status(404).json({ message: "Application not found" });
        if (application.studentId !== req.userId) return res.status(403).json({ message: "Access denied" });

        application.status = 'SUBMITTED';
        await application.save();

        res.status(200).json({ message: "Application submitted successfully", application });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Admin Only
exports.getAllApplications = async (req, res) => {
    try {
        const applications = await Application.findAll({ include: [db.User] });
        res.status(200).json(applications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body; // VERIFIED, ISSUE_RAISED, REJECTED

        const application = await Application.findByPk(id);
        if (!application) return res.status(404).json({ message: "Application not found" });

        application.status = status;
        await application.save();

        res.status(200).json({ message: `Application status updated to ${status}`, application });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.addNote = async (req, res) => {
    try {
        const { id } = req.params;
        const { content } = req.body;
        const adminId = req.userId;

        const note = await db.InternalNote.create({
            applicationId: id,
            adminId,
            content
        });

        const noteWithUser = await db.InternalNote.findByPk(note.id, {
            include: [{ model: db.User, attributes: ['name'] }]
        });

        res.status(201).json(noteWithUser);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
