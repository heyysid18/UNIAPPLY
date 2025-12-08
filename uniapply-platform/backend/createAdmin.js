const db = require('./src/models');
const bcrypt = require('bcryptjs');

const createAdmin = async () => {
    try {
        await db.sequelize.authenticate();
        console.log('Database connected.');

        const email = 'admin@uniapply.com';
        const password = 'admin';
        const hashedPassword = await bcrypt.hash(password, 8);

        const [admin, created] = await db.User.findOrCreate({
            where: { email },
            defaults: {
                name: 'System Admin',
                password: hashedPassword,
                role: 'admin'
            }
        });

        if (created) {
            console.log(`Admin created: ${email} / ${password}`);
        } else {
            console.log(`Admin already exists. Resetting password...`);
            admin.password = hashedPassword;
            admin.role = 'admin';
            await admin.save();
            console.log(`Admin password reset to: ${password}`);
        }

        process.exit(0);
    } catch (error) {
        console.error('Failed to create admin:', error);
        process.exit(1);
    }
};

createAdmin();
