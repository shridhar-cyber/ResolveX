require("dotenv").config();

const connectDB = require("../config/db");
const User = require("../models/User");
const readline = require("readline");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
});

const ask = (question) =>
    new Promise((resolve) => rl.question(question, resolve));

const resetAdminPassword = async () => {
    try {
        await connectDB();

        const email = process.env.ADMIN_EMAIL.toLowerCase().trim();

        const admin = await User.findOne({
            email,
            role: "admin",
        }).select("+password");

        if (!admin) {
            throw new Error("Admin account not found");
        }

        const password = await ask("Enter a new admin password: ");

        if (password.length < 8) {
            throw new Error("Password must be at least 8 characters");
        }

        admin.password = password;
        await admin.save();

        console.log("Admin password reset successfully.");
        process.exit(0);
    } catch (error) {
        console.error("Password reset failed:", error.message);
        process.exit(1);
    } finally {
        rl.close();
    }
};

resetAdminPassword();