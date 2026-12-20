require("dotenv").config();

const connectDB = require("../config/db");
const User = require("../models/User");

const createUser = async (userData) => {
    const existingUser = await User.findOne({
        email: userData.email.toLowerCase().trim(),
    });

    if (existingUser) {
        console.log(`${userData.role} account already exists: ${userData.email}`);
        return;
    }

    await User.create(userData);

    console.log(`${userData.role} account created: ${userData.email}`);
};

const seedUsers = async () => {
    try {
        await connectDB();

        const requiredVariables = [
            "ADMIN_NAME",
            "ADMIN_EMAIL",
            "ADMIN_PASSWORD",
            "AGENT_NAME",
            "AGENT_EMAIL",
            "AGENT_PASSWORD",
        ];

        for (const variable of requiredVariables) {
            if (!process.env[variable]) {
                throw new Error(`Missing environment variable: ${variable}`);
            }
        }

        await createUser({
            name: process.env.ADMIN_NAME,
            email: process.env.ADMIN_EMAIL,
            password: process.env.ADMIN_PASSWORD,
            role: "admin",
        });

        await createUser({
            name: process.env.AGENT_NAME,
            email: process.env.AGENT_EMAIL,
            password: process.env.AGENT_PASSWORD,
            role: "agent",
        });

        console.log("User seeding completed.");
        process.exit(0);
    } catch (error) {
        console.error("User seeding failed:", error.message);
        process.exit(1);
    }
};

seedUsers();