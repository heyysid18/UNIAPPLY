const db = require('../models');
const Document = db.Document;
const DocumentConfig = db.DocumentConfig;
const Application = db.Application;
const aiService = require('../services/aiService');

exports.uploadDocument = async (req, res) => {
    try {
        const { applicationId, type } = req.body;
        const file = req.file;

        if (!file) return res.status(400).json({ message: "No file uploaded" });

        // Optional: specific application binding
        if (applicationId) {
            const application = await Application.findByPk(applicationId);
            if (application && application.studentId !== req.userId && req.userRole !== 'admin') {
                return res.status(403).json({ message: "Access denied to this application" });
            }
        }

        const document = await Document.create({
            studentId: req.userId,
            applicationId: applicationId || null,
            type,
            url: file.filename,
            verificationStatus: 'PENDING'
        });

        const config = await DocumentConfig.findOne({ where: { type } });
        const fieldsToExtract = config ? config.fields : [];

        // Trigger AI Extraction (Async)
        aiService.extractData(file.path, type, fieldsToExtract, file.mimetype).then(async (data) => {
            document.aiData = data;
            await document.save();
        }).catch(err => console.error("AI Extraction Failed", err));

        res.status(201).json(document);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.createConfig = async (req, res) => {
    try {
        const { type, fields, description } = req.body;
        // Upsert config
        const [config, created] = await DocumentConfig.findOrCreate({
            where: { type },
            defaults: { fields, description }
        });

        if (!created) {
            config.fields = fields;
            config.description = description;
            await config.save();
        }

        res.status(200).json(config);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getConfigs = async (req, res) => {
    try {
        const configs = await DocumentConfig.findAll();
        res.status(200).json(configs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.verifyDocument = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, adminComments } = req.body; // VERIFIED, REJECTED, ISSUE_RAISED

        const document = await Document.findByPk(id);
        if (!document) return res.status(404).json({ message: "Document not found" });

        document.verificationStatus = status;
        if (adminComments) document.adminComments = adminComments;

        await document.save();

        res.status(200).json(document);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getDocument = async (req, res) => {
    try {
        const { id } = req.params;
        const document = await Document.findByPk(id);

        if (!document) return res.status(404).json({ message: "Document not found" });

        // Check access: Admin or Owner
        if (document.applicationId) {
            const application = await Application.findByPk(document.applicationId);
            if (application && application.studentId !== req.userId && req.userRole !== 'admin') {
                return res.status(403).json({ message: "Access denied" });
            }
        }

        res.status(200).json(document);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateDocument = async (req, res) => {
    try {
        const { id } = req.params;
        const { aiData, verificationStatus } = req.body; // Student confirming data

        const document = await Document.findByPk(id);
        if (!document) return res.status(404).json({ message: "Document not found" });

        // Check access: Owner
        const application = await Application.findByPk(document.applicationId);
        if (application.studentId !== req.userId) {
            return res.status(403).json({ message: "Access denied" });
        }

        if (aiData) document.aiData = aiData;
        // Optionally allow student to set status to something like 'CONFIRMED' or keep 'PENDING'
        // For now, we update data and keep status as is or allow 'PENDING' explicitly.

        await document.save();
        res.status(200).json(document);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getAllDocuments = async (req, res) => {
    try {
        const documents = await Document.findAll({
            include: [
                { model: db.User, attributes: ['name', 'email'] },
                { model: db.Application, attributes: ['program'] }
            ],
            order: [['createdAt', 'DESC']]
        });
        res.status(200).json(documents);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
