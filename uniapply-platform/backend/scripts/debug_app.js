const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const db = require('../src/models');

async function debug() {
    try {
        console.log("Connecting to DB...");
        await db.sequelize.authenticate();
        console.log("Connection successful.");

        console.log("Fetching all applications...");
        const apps = await db.Application.findAll();
        console.log(`Found ${apps.length} applications.`);

        if (apps.length > 0) {
            const firstId = apps[0].id;
            console.log(`Attempting to fetch Application by PK: ${firstId}`);

            const app = await db.Application.findByPk(firstId, {
                include: [db.Document]
            });

            if (app) {
                console.log("Successfully fetched application with Documents.");
                console.log("Documents count:", app.Documents ? app.Documents.length : 0);
            } else {
                console.error("FAILED: findByPk returned null for known ID.");
            }
        } else {
            console.log("No applications found in DB to test.");
        }

    } catch (error) {
        console.error("Debug Error:", error);
    } finally {
        await db.sequelize.close();
    }
}

debug();
