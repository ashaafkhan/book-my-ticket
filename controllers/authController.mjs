import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../config/db.mjs";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const saltRounds = 10;

export const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).send({ error: "username, email and password are required" });
    }

    if (!emailRegex.test(email)) {
      return res.status(400).send({ error: "Invalid email format" });
    }

    if (password.length < 6) {
      return res.status(400).send({ error: "Password must be at least 6 characters" });
    }

    const existingUser = await pool.query(
      "SELECT username, email FROM users WHERE username = $1 OR email = $2 LIMIT 1",
      [username, email]
    );

    if (existingUser.rowCount > 0) {
      if (existingUser.rows[0].username === username) {
        return res.status(409).send({ error: "Username already exists" });
      }
      return res.status(409).send({ error: "Email already exists" });
    }

    const passwordHash = await bcrypt.hash(password, saltRounds);

    const result = await pool.query(
      "INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id",
      [username, email, passwordHash]
    );

    return res.status(201).send({
      message: "User registered successfully",
      userId: result.rows[0].id,
    });
  } catch (error) {
    if (error.code === "23505") {
      if (error.constraint === "users_username_key") {
        return res.status(409).send({ error: "Username already exists" });
      }
      if (error.constraint === "users_email_key") {
        return res.status(409).send({ error: "Email already exists" });
      }
      return res.status(409).send({ error: "Username or email already exists" });
    }

    console.log(error);
    return res.status(500).send({ error: "Internal server error" });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).send({ error: "email and password are required" });
    }

    const result = await pool.query(
      "SELECT id, username, email, password_hash FROM users WHERE email = $1 LIMIT 1",
      [email]
    );

    if (result.rowCount === 0) {
      return res.status(401).send({ error: "Invalid credentials" });
    }

    const user = result.rows[0];
    const isValid = await bcrypt.compare(password, user.password_hash);

    if (!isValid) {
      return res.status(401).send({ error: "Invalid credentials" });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).send({ error: "JWT secret is not configured" });
    }

    const token = jwt.sign(
      {
        userId: user.id,
        username: user.username,
        email: user.email,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(200).send({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({ error: "Internal server error" });
  }
};
