const db = require('../src/models');
const bcrypt = require('bcryptjs');

async function createAdmin() {
    try {
        console.log("Connecting to database...");
        await db.sequelize.authenticate();
        console.log("Connection established.");

        const email = "admin@uniapply.com";
        const password = "admin123";

        // Check if admin exists
        const existingAdmin = await db.User.findOne({ where: { email } });
        if (existingAdmin) {
            console.log("Admin user already exists.");
            // Ensure role is admin
            if (existingAdmin.role !== 'admin') {
                existingAdmin.role = 'admin';
                await existingAdmin.save();
                console.log("Updated existing user to admin role.");
            }
            process.exit(0);
        }

        const hashedPassword = await bcrypt.hash(password, 8);

        await db.User.create({
            name: "System Administrator",
            email: email,
            password: hashedPassword,
            role: "admin"
        });

        console.log("✅ Admin user created successfully!");
        console.log(`Email: ${email}`);
        console.log(`Password: ${password}`);

    } catch (error) {
        console.error("❌ Failed to create admin:", error);
    } finally {
        await db.sequelize.close();
    }
}

createAdmin();
