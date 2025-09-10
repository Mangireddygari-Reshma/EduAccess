import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRouter from "./routes/auth.js";
import studentsRouter from "./routes/students.js";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
	res.json({ status: "ok" });
});

app.use("/api/auth", authRouter);
app.use("/api/students", studentsRouter);

// Serve frontend build if present
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDist = path.join(__dirname, "..", "..", "client", "dist");
app.use(express.static(clientDist));
// For any non-API GET route, serve index.html (client-side routing)
app.get(/^(?!\/api).*/, (_req, res) => {
	res.sendFile(path.join(clientDist, "index.html"));
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
	console.log(`API listening on http://localhost:${PORT}`);
});


