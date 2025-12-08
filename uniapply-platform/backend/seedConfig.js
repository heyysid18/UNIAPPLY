const db = require('./src/models');

const seedDocs = async () => {
    try {
        await db.sequelize.authenticate();
        console.log('Database connected.');

        const configs = [
            {
                type: 'AADHAR',
                description: 'Aadhar Card for Identity Verification',
                fields: [
                    { key: 'name', label: 'Full Name', type: 'text' },
                    { key: 'uid', label: 'Aadhar Number', type: 'text' },
                    { key: 'dob', label: 'Date of Birth', type: 'date' },
                    { key: 'address', label: 'Address', type: 'textarea' }
                ]
            },
            {
                type: 'MARKSHEET_12',
                description: 'Class 12th Marksheet',
                fields: [
                    { key: 'student_name', label: 'Student Name', type: 'text' },
                    { key: 'school_name', label: 'School Name', type: 'text' },
                    { key: 'board', label: 'Board', type: 'text' },
                    { key: 'percentage', label: 'Percentage/CGPA', type: 'text' },
                    { key: 'passing_year', label: 'Year of Passing', type: 'number' }
                ]
            }
        ];

        for (const conf of configs) {
            const [record, created] = await db.DocumentConfig.findOrCreate({
                where: { type: conf.type },
                defaults: conf
            });
            if (created) console.log(`Created config: ${conf.type}`);
            else console.log(`Config already exists: ${conf.type}`);
        }

        console.log('Seeding completed.');
        process.exit(0);
    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    }
};

seedDocs();
