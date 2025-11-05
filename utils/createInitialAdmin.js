import bcrypt from "bcryptjs";
import User from "../models/user.model.js";
import {ADMIN_PASSWORD, ADMIN_EMAIL, ADMIN_NAME} from "../config/env.js";

export const ensureAdminUser = async (req, res) => {
    const existingAdmin = await User.findOne({role: "admin"});
    if(existingAdmin) {
        console.log("Admin already exists", existingAdmin.email);
        return;
    }
    if(!ADMIN_PASSWORD || !ADMIN_EMAIL || !ADMIN_NAME) {
        console.error("Missing ADMIN_* env vars. Cannot create initial admin.");
    }
    const salt = await bcrypt.genSalt(10);
    const hashPassword = await bcrypt.hash(ADMIN_PASSWORD, salt);

    const adminUser = await User.create({
        name: ADMIN_NAME,
        email: ADMIN_EMAIL,
        password: hashPassword,
        role: "admin",});

    console.log("Initial admin created:", adminUser.email);
}