import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api";
import { useAuth } from "../authContext";
import usePageMeta from "../usePageMeta";

export default function Login() {
	usePageMeta("Login UI", "Login to access your dashboard");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState("");
	const { login } = useAuth();
	const navigate = useNavigate();

	async function handleSubmit(e) {
		e.preventDefault();
		setError("");
		try {
			const res = await api.post("/auth/login", { email, password });
			login(res.data.token, res.data.user);
			navigate(res.data.user.role === "admin" ? "/admin" : "/student", { replace: true });
		} catch (err) {
			setError(err.response?.data?.error || "Login failed");
		}
	}

	return (
		<div className="container">
			<div className="card" style={{ maxWidth: 480, margin: "2rem auto" }}>
				<div className="header">
					<h2 style={{ margin: 0 }}>Login</h2>
				</div>
				<form className="form" onSubmit={handleSubmit}>
					<div className="row">
						<label>Email</label>
						<input placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
					</div>
					<div className="row">
						<label>Password</label>
						<input type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
					</div>
					<button type="submit">Login</button>
				</form>
				{error && <p style={{ color: "#fca5a5" }}>{error}</p>}
				<p style={{ color: "var(--muted)", marginTop: 12 }}>
					No account? <Link to="/signup">Sign up</Link>
				</p>
			</div>
		</div>
	);
}


