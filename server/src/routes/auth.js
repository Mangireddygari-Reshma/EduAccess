import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { db, initializeDatabase } from "../db.js";

initializeDatabase();

const router = Router();

function signToken(user) {
	const payload = { id: user.id, role: user.role, name: user.name, email: user.email };
	const secret = process.env.JWT_SECRET || "dev_secret";
	return jwt.sign(payload, secret, { expiresIn: "7d" });
}

router.post("/signup", (req, res) => {
	const { name, email, password, role, course } = req.body;
	if (!name || !email || !password) return res.status(400).json({ error: "Missing fields" });
	const userRole = role === "admin" ? "admin" : "student";
	bcrypt
		.hash(password, 10)
		.then((passwordHash) => {
			db.run(
				"INSERT INTO users (name, email, passwordHash, role) VALUES (?, ?, ?, ?)",
				[name, email, passwordHash, userRole],
				function (err) {
					if (err) {
						return res.status(400).json({ error: "Email already exists" });
					}
					db.get("SELECT * FROM users WHERE id = ?", [this.lastID], (err2, user) => {
						if (err2) return res.status(500).json({ error: "DB error" });
						// Create a student profile for student role
						if (user.role === "student") {
							const selectedCourse = course && String(course).trim().length ? course : "MERN Bootcamp";
							db.run(
								"INSERT INTO students (userId, name, email, course, enrollmentDate) VALUES (?, ?, ?, ?, date('now'))",
								[user.id, user.name, user.email, selectedCourse]
							);
						}
						const token = signToken(user);
						return res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
					});
				}
			);
		})
		.catch(() => res.status(500).json({ error: "Hash error" }));
});

router.post("/login", (req, res) => {
	const { email, password } = req.body;
	if (!email || !password) return res.status(400).json({ error: "Missing fields" });
	db.get("SELECT * FROM users WHERE email = ?", [email], async (err, user) => {
		if (err) return res.status(500).json({ error: "DB error" });
		if (!user) return res.status(401).json({ error: "Invalid credentials" });
		const ok = await bcrypt.compare(password, user.passwordHash);
		if (!ok) return res.status(401).json({ error: "Invalid credentials" });
		const token = signToken(user);
		return res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
	});
});

// profile
router.get("/me", (req, res) => {
	const authHeader = req.headers.authorization || "";
	const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
	if (!token) return res.status(401).json({ error: "Missing token" });
	try {
		const payload = jwt.verify(token, process.env.JWT_SECRET || "dev_secret");
		return res.json({ user: payload });
	} catch (e) {
		return res.status(401).json({ error: "Invalid token" });
	}
});

export default router;


