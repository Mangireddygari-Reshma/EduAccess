import { useEffect, useState } from "react";
import api from "../api";
import { useAuth } from "../authContext";
import usePageMeta from "../usePageMeta";

export default function StudentDashboard() {
	usePageMeta("Student Dashboard", "View and update your profile");
	const { user, setUser, logout } = useAuth();
	const [profile, setProfile] = useState(null);
	const [error, setError] = useState("");

	useEffect(() => {
		api
			.get("/students/me")
			.then((res) => setProfile(res.data))
			.catch((err) => {
				setError(err?.response?.data?.error || "Load failed");
				// Ensure the page renders even if load failed
				setProfile({ name: "", email: "", course: "", enrollmentDate: "" });
			});
	}, []);

	async function handleSave() {
		try {
			await api.put("/students/me", { name: profile.name, email: profile.email, course: profile.course });
			// reflect email/name in auth if changed
			setUser({ ...user, name: profile.name, email: profile.email });
		} catch (err) {
			setError(err?.response?.data?.error || "Update failed");
		}
	}

	if (!profile) return <div style={{ maxWidth: 600, margin: "2rem auto" }}>Loading...</div>;

	return (
		<div className="container">
			<div className="header">
				<h2 style={{ margin: 0 }}>Student Dashboard</h2>
				<button className="btn btn-outline" onClick={logout}>Logout</button>
			</div>
			<div className="metrics">
				<div className="metric-card">
					<div className="metric-label">Student ID</div>
					<div className="metric-value">#{profile.id || profile.userId || "--"}</div>
				</div>
				<div className="metric-card">
					<div className="metric-label">Current Course</div>
					<div className="metric-value">{profile.course || "—"}</div>
				</div>
				<div className="metric-card">
					<div className="metric-label">Enrollment Date</div>
					<div className="metric-value">{profile.enrollmentDate || "—"}</div>
				</div>
			</div>
			<div className="card" style={{ maxWidth: 960 }}>
				<h3 className="section-title">Profile Information</h3>
				<p className="section-subtitle">View and update your personal information</p>
				{error && <p style={{ color: "#fca5a5" }}>{error}</p>}
				<div className="form">
					<div className="row">
						<label>Name</label>
						<input value={profile.name || ""} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
					</div>
					<div className="row">
						<label>Email</label>
						<input value={profile.email || ""} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
					</div>
					<div className="row">
						<label>Course</label>
						<select value={profile.course || ""} onChange={(e) => setProfile({ ...profile, course: e.target.value })}>
							<option value="MERN Bootcamp">MERN Bootcamp</option>
							<option value="Full Stack Development">Full Stack Development</option>
							<option value="React Fundamentals">React Fundamentals</option>
							<option value="Node.js Backend">Node.js Backend</option>
						</select>
					</div>
					<div className="row">
						<label>Enrollment Date</label>
						<input value={profile.enrollmentDate || ""} readOnly />
					</div>
					<div style={{ display: "flex", gap: 8 }}>
						<button className="btn btn-primary glow" onClick={handleSave}>Save</button>
						<button className="btn btn-outline" onClick={() => window.location.reload()}>Cancel</button>
					</div>
				</div>
			</div>
		</div>
	);
}


