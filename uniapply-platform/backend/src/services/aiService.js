const { GoogleGenerativeAI } = require("@google/generative-ai");
const fs = require("fs");
const dotenv = require("dotenv");

dotenv.config();

// Ensure API key is present, otherwise fallback to mock implementation or error safely
// FALLBACK: Hardcoded key as per user request (issues with .env loading)
const apiKey = process.env.GEMINI_API_KEY || "AIzaSyDQakC-kdEKQDcgZ-gc-JdNipw6veMY5bc";
let genAI = null;
let model = null;

if (apiKey) {
    try {
        console.log(`[DEBUG] Attempting to init Gemini with Key: ${apiKey.substring(0, 5)}...`);
        genAI = new GoogleGenerativeAI(apiKey);
        // Using gemini-2.0-flash-exp as it is confirmed available (1.5-flash returned 404)
        model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });
        console.log("[DEBUG] Gemini Model initialized successfully (gemini-2.0-flash-exp).");
    } catch (err) {
        console.error("Failed to initialize Gemini Client", err);
    }
} else {
    // Should not happen now with fallback
    console.error("[CRITICAL] GEMINI_API_KEY is missing!");
}

// Helper to convert file to GoogleAI compatible format
function fileToGenerativePart(path, mimeType) {
    return {
        inlineData: {
            data: fs.readFileSync(path).toString("base64"),
            mimeType
        },
    };
}

exports.extractData = async (documentPath, docType, fieldsToExtract = [], explicitMimeType = null) => {
    try {
        console.log(`Starting AI Extraction for ${docType} : ${documentPath}`);

        if (!model) {
            console.warn(`[DEBUG] Gemini Model is null. API Key Present? ${!!apiKey}`);
            console.warn("Gemini API Key missing or client init failed. Falling back to Mock.");
            return mockExtraction(docType, fieldsToExtract);
        }

        // Use explicit mime type from Multer if available, else fallback to extension check
        const mimeType = explicitMimeType || (documentPath.endsWith('.pdf') ? 'application/pdf' : 'image/jpeg');
        console.log(`Using MimeType: ${mimeType}`);

        // Prepare Prompt
        let promptRequest = "";
        if (fieldsToExtract.length > 0) {
            const fieldList = fieldsToExtract.map(f => `"${f.key}" (${f.label})`).join(", ");
            promptRequest = `Extract the following details from the document: ${fieldList}.`;
        } else {
            promptRequest = "Extract all visible key details such as Name, ID Number, DOB.";
        }

        const prompt = `${promptRequest} 
        
        INSTRUCTIONS:
        1. Parse the provided document image/PDF.
        2. Extract the values for the requested fields.
        3. OUTPUT FORMAT: Return ONLY a valid JSON object. No markdown, no prefixes (e.g. 'json'), no comments.
        4. JSON KEYS: The keys must strictly match: ${fieldsToExtract.map(f => f.key).join(", ")}.
        5. MISSING DATA: If a field is not found or illegible, return "NOT_FOUND" (string) instead of null.
        6. DATES: Format all dates as YYYY-MM-DD.
        7. NAMES: Extract full names as they appear.
        `;

        const imagePart = fileToGenerativePart(documentPath, mimeType);

        const result = await model.generateContent([prompt, imagePart]);
        const response = await result.response;
        const text = response.text();

        console.log("Raw AI Response:", text);

        // Clean up markdown code blocks if present (Gemini sometimes adds ```json ... ```)
        let cleanText = text.replace(/```json/g, "").replace(/```/g, "").trim();

        // Sanitize check: if it starts with unexpected chars, try to find {
        const firstBrace = cleanText.indexOf('{');
        const lastBrace = cleanText.lastIndexOf('}');
        if (firstBrace !== -1 && lastBrace !== -1) {
            cleanText = cleanText.substring(firstBrace, lastBrace + 1);
        }

        let extractedData = JSON.parse(cleanText);

        // Add metadata
        extractedData.confidence = 0.90;
        extractedData.extractionDate = new Date();

        return extractedData;

    } catch (error) {
        console.error("Gemini AI Extraction Error:", error);
        // Log deep error details if available (common in Gemini API)
        if (error.response) {
            console.error("Gemini Response Error Details:", JSON.stringify(error.response, null, 2));
        }
        return {
            error: "Failed to extract data",
            details: error.message
        };
    }
};

// Fallback Mock Function (kept for robustness if API key is missing)
function mockExtraction(docType, fieldsToExtract) {
    let extractedData = {
        confidence: 0.95,
        extractionDate: new Date(),
        mock: true
    };

    if (fieldsToExtract.length > 0) {
        fieldsToExtract.forEach(field => {
            let mockValue = "MOCKED_VALUE";
            const key = field.key.toLowerCase();
            if (key.includes('date') || key.includes('dob')) mockValue = "2000-01-01";
            else if (key.includes('name')) mockValue = "John Doe";
            else if (key.includes('number') || key.includes('id')) mockValue = "1234567890";
            extractedData[field.key] = mockValue;
        });
    }
    return extractedData;
}
