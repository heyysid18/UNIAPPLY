const db = require('../models');
const Document = db.Document;
const Application = db.Application;
const aiService = require('../services/aiService');

exports.uploadDocument = async (req, res) => {
    try {
        const { applicationId, type } = req.body;
        const file = req.file;

        if (!file) return res.status(400).json({ message: "No file uploaded" });

        const application = await Application.findByPk(applicationId);
        if (!application) return res.status(404).json({ message: "Application not found" });
        if (application.studentId !== req.userId && req.userRole !== 'admin') {
            return res.status(403).json({ message: "Access denied" });
        }

        const document = await Document.create({
            applicationId,
            type,
            url: file.filename, // In real app, upload to S3/Cloudinary and store URL
            verificationStatus: 'PENDING'
        });

        // Trigger AI Extraction (Async)
        aiService.extractData(file.path, type).then(async (data) => {
            document.aiData = data;
            await document.save();
        }).catch(err => console.error("AI Extraction Failed", err));

        res.status(201).json(document);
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
