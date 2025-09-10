import { Router } from "express";
import { db } from "../db.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

// Admin: list all students
router.get("/", requireAuth, requireRole("admin"), (_req, res) => {
	db.all("SELECT * FROM students ORDER BY id DESC", (err, rows) => {
		if (err) return res.status(500).json({ error: "DB error" });
		return res.json(rows);
	});
});

// Admin: create student
router.post("/", requireAuth, requireRole("admin"), (req, res) => {
	const { name, email, course, enrollmentDate } = req.body;
	if (!name || !email) return res.status(400).json({ error: "Missing fields" });
	db.run(
		"INSERT INTO students (name, email, course, enrollmentDate) VALUES (?, ?, ?, ?)",
		[name, email, course || "MERN Bootcamp", enrollmentDate || new Date().toISOString().slice(0, 10)],
		function (err) {
			if (err) return res.status(400).json({ error: "DB insert error" });
			db.get("SELECT * FROM students WHERE id=?", [this.lastID], (err2, row) => {
				if (err2) return res.status(500).json({ error: "DB error" });
				return res.status(201).json(row);
			});
		}
	);
});

// Admin: update
router.put("/:id", requireAuth, requireRole("admin"), (req, res) => {
	const { id } = req.params;
	const { name, email, course, enrollmentDate } = req.body;
	db.run(
		"UPDATE students SET name=?, email=?, course=?, enrollmentDate=? WHERE id=?",
		[name, email, course, enrollmentDate, id],
		function (err) {
			if (err) return res.status(400).json({ error: "DB update error" });
			return res.json({ updated: this.changes });
		}
	);
});

// Admin: delete
router.delete("/:id", requireAuth, requireRole("admin"), (req, res) => {
	const { id } = req.params;
	db.run("DELETE FROM students WHERE id=?", [id], function (err) {
		if (err) return res.status(400).json({ error: "DB delete error" });
		return res.json({ deleted: this.changes });
	});
});

// Student: get own profile
router.get("/me", requireAuth, (req, res) => {
	// Prefer userId for stable linkage
	db.get("SELECT * FROM students WHERE userId = ?", [req.user.id], (err, row) => {
		if (err) return res.status(500).json({ error: "DB error" });
		return res.json(row || null);
	});
});

// Student: update own profile
router.put("/me", (req, res) => {
	const { name, email, course } = req.body;
	const userId = req.user?.id; // may be undefined when unauthenticated

	const nextCourse = (course && String(course).trim().length) ? String(course).trim() : null;
	const nextName = (name && String(name).trim().length) ? String(name).trim() : null;
	const nextEmail = (email && String(email).trim().length) ? String(email).trim() : null;

	// Use a transaction to keep users and students in sync and upsert student if missing
	db.serialize(() => {
		db.run("BEGIN TRANSACTION");
		// Update users table either by id (if authenticated) or by email (if unauthenticated)
		db.run(
			userId
				? "UPDATE users SET name = COALESCE(?, name), email = COALESCE(?, email) WHERE id = ?"
				: "UPDATE users SET name = COALESCE(?, name) WHERE email = COALESCE(?, email)",
			userId ? [nextName, nextEmail, userId] : [nextName, nextEmail],
			function (err) {
				if (err) {
					db.run("ROLLBACK");
					const message = /UNIQUE/.test(String(err)) ? "Email already in use" : "User update error";
					return res.status(400).json({ error: message });
				}
			}
		);
		// Update student by userId if present; otherwise by email
		db.run(
			userId
				? "UPDATE students SET name = COALESCE(?, name), email = COALESCE(?, email), course = COALESCE(?, course) WHERE userId = ?"
				: "UPDATE students SET name = COALESCE(?, name), course = COALESCE(?, course) WHERE email = COALESCE(?, email)",
			userId ? [nextName, nextEmail, nextCourse, userId] : [nextName, nextCourse, nextEmail],
			function (err2) {
				if (err2) {
					db.run("ROLLBACK");
					const message = /UNIQUE/.test(String(err2)) ? "Student email already exists" : "Student update error";
					return res.status(400).json({ error: message });
				}
				if (this.changes === 0) {
					// No student row for this userId — create one
					db.run(
						userId
							? "INSERT INTO students (userId, name, email, course, enrollmentDate) SELECT id, name, email, COALESCE(?, 'MERN Bootcamp'), date('now') FROM users WHERE id = ?"
							: "INSERT INTO students (userId, name, email, course, enrollmentDate) VALUES (NULL, COALESCE(?, ''), COALESCE(?, ''), COALESCE(?, 'MERN Bootcamp'), date('now'))",
						userId ? [nextCourse, userId] : [nextName ?? "", nextEmail ?? "", nextCourse ?? "MERN Bootcamp"],
						function (err3) {
							if (err3) {
								db.run("ROLLBACK");
								return res.status(400).json({ error: "Failed to create student profile" });
							}
							db.run("COMMIT");
							return res.json({ created: true });
						}
					);
				} else {
					db.run("COMMIT");
					return res.json({ updated: true });
				}
			}
		);
	});
});

export default router;


