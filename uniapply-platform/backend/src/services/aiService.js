exports.extractData = async (documentPath, docType) => {
    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Mock extraction based on document type
    // In a real scenario, this would call Python/Flask API with LLaMA or Tesseract

    let extractedData = {
        confidence: 0.95,
        extractionDate: new Date()
    };

    if (docType === 'AADHAR') {
        extractedData = {
            ...extractedData,
            name: "John Doe",
            uid: "1234-5678-9012",
            dob: "01-01-2000",
            address: "123 Uni Lane, Tech City"
        };
    } else if (docType === 'MARKSHEET_10') {
        extractedData = {
            ...extractedData,
            school: "Central High School",
            board: "CBSE",
            year: "2016",
            cgpa: "9.8"
        };
    } else if (docType === 'MARKSHEET_12') {
        extractedData = {
            ...extractedData,
            school: "Central High School",
            board: "CBSE",
            year: "2018",
            percentage: "95%"
        };
    }

    return extractedData;
};
