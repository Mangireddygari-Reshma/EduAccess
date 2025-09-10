import sqlite3 from "sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbFile = path.join(__dirname, "..", "data.sqlite");

sqlite3.verbose();
export const db = new sqlite3.Database(dbFile);

export function initializeDatabase() {
	db.serialize(() => {
		db.run(
			`CREATE TABLE IF NOT EXISTS users (
				id INTEGER PRIMARY KEY AUTOINCREMENT,
				name TEXT NOT NULL,
				email TEXT UNIQUE NOT NULL,
				passwordHash TEXT NOT NULL,
				role TEXT NOT NULL CHECK(role IN ('admin','student')),
				createdAt TEXT DEFAULT CURRENT_TIMESTAMP
			)`
		);

		db.run(
			`CREATE TABLE IF NOT EXISTS students (
				id INTEGER PRIMARY KEY AUTOINCREMENT,
				userId INTEGER,
				name TEXT NOT NULL,
				email TEXT UNIQUE NOT NULL,
				course TEXT,
				enrollmentDate TEXT,
				FOREIGN KEY(userId) REFERENCES users(id) ON DELETE SET NULL
			)`
		);
	});
}


