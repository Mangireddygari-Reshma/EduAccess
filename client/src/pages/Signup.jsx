import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api";
import { useAuth } from "../authContext";
import usePageMeta from "../usePageMeta";

export default function Signup() {
	usePageMeta("Sign Up UI", "Create your account to get started");
	const [name, setName] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [role, setRole] = useState("student");
	const [error, setError] = useState("");
	const { login } = useAuth();
	const navigate = useNavigate();

	async function handleSubmit(e) {
		e.preventDefault();
		setError("");
		try {
			const res = await api.post("/auth/signup", { name, email, password, role });
			login(res.data.token, res.data.user);
			navigate(res.data.user.role === "admin" ? "/admin" : "/student", { replace: true });
		} catch (err) {
			setError(err.response?.data?.error || "Signup failed");
		}
	}

	return (
		<div className="container">
			<div className="card" style={{ maxWidth: 480, margin: "2rem auto" }}>
				<div className="header">
					<h2 style={{ margin: 0 }}>Sign Up</h2>
				</div>
				<form className="form" onSubmit={handleSubmit}>
					<div className="row">
						<label>Name</label>
						<input placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
					</div>
					<div className="row">
						<label>Email</label>
						<input placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
					</div>
					<div className="row">
						<label>Password</label>
						<input type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
					</div>
					<div className="row">
						<label>Role</label>
						<select value={role} onChange={(e) => setRole(e.target.value)}>
							<option value="student">Student</option>
							<option value="admin">Admin</option>
						</select>
					</div>
					<button type="submit">Create account</button>
				</form>
				{error && <p style={{ color: "#fca5a5" }}>{error}</p>}
				<p style={{ color: "var(--muted)", marginTop: 12 }}>
					Have an account? <Link to="/login">Login</Link>
				</p>
			</div>
		</div>
	);
}


