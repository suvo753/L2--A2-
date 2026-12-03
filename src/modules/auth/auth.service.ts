import bcrypt from "bcryptjs";
import Jwt from "jsonwebtoken";
import type { login_data, register_data } from "./auth.interface";
import config from "../../config/env";
import { pool } from "../../config/db";


const register_db = async (payload: register_data) => {

    const { name, email, password, role } = payload;

    // Role validation
    if (role && role !== "attendee" && role !== "organizer") {
        throw new Error("Invalid Role");
    }

    const hash_password = await bcrypt.hash(password, 10);

    const result = await pool.query(`
        INSERT INTO users (name, email, password, role)
        VALUES ($1, $2, $3, COALESCE($4, 'attendee'))
        RETURNING id, name, email, role, created_at
    `, [name, email, hash_password, role]);
    
    return result.rows[0];
};


const Login_db = async (payload: login_data) => {

    const { email, password } = payload;

    const user = await pool.query(`
        SELECT * FROM users WHERE email = $1
    `, [email]);

    // Check user exists
    if (user.rows.length === 0) {
        throw new Error("Invalid email or password");
    }

    // Check password
    const compare_password = await bcrypt.compare(
        password,
        user.rows[0].password
    );

    if (!compare_password) {
        throw new Error("Invalid email or password");
    }

    const user_payload = {
        id: user.rows[0].id,
        name: user.rows[0].name,
        email: user.rows[0].email,
        role: user.rows[0].role
    };

    const token = Jwt.sign(
        user_payload,
        config.jwt_secret,
        { expiresIn: "7d" }
    );

    return {
        token,
        user: user_payload
    };
};


export const auth_service = {
    register_db,
    Login_db
};