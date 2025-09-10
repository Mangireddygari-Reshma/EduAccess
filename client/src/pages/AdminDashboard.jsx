import { useEffect, useState } from "react";
import api from "../api";
import { useAuth } from "../authContext";
import usePageMeta from "../usePageMeta";

export default function AdminDashboard() {
	usePageMeta("Admin Dashboard", "Manage student records");
	const { logout } = useAuth();
	const [students, setStudents] = useState([]);
	const [form, setForm] = useState({ name: "", email: "", course: "MERN Bootcamp", enrollmentDate: "" });
	const [editingId, setEditingId] = useState(null);
	const [error, setError] = useState("");

	function load() {
		api
			.get("/students")
			.then((res) => setStudents(res.data))
			.catch(() => setError("Load failed"));
	}

	useEffect(() => {
		load();
	}, []);

	async function handleSubmit(e) {
		e.preventDefault();
		try {
			if (editingId) {
				await api.put(`/students/${editingId}`, form);
				setEditingId(null);
			} else {
				await api.post("/students", form);
			}
			setForm({ name: "", email: "", course: "MERN Bootcamp", enrollmentDate: "" });
			load();
		} catch (err) {
			setError(err.response?.data?.error || "Save failed");
		}
	}

	async function handleEdit(s) {
		setEditingId(s.id);
		setForm({ name: s.name, email: s.email, course: s.course || "", enrollmentDate: s.enrollmentDate || "" });
	}

	async function handleDelete(id) {
		try {
			await api.delete(`/students/${id}`);
			load();
		} catch (err) {
			setError("Delete failed");
		}
	}

	return (
		<div className="container">
			<div className="header">
				<h2 style={{ margin: 0 }}>Admin Dashboard</h2>
				<button onClick={logout}>Logout</button>
			</div>
			<div className="card">
				{error && <p style={{ color: "#fca5a5" }}>{error}</p>}
				<form className="form" onSubmit={handleSubmit}>
					<div className="row">
						<label>Name</label>
						<input placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
					</div>
					<div className="row">
						<label>Email</label>
						<input placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
					</div>
					<div className="row">
						<label>Course</label>
						<select value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })}>
							<option value="MERN Bootcamp">MERN Bootcamp</option>
							<option value="Full Stack Development">Full Stack Development</option>
							<option value="React Fundamentals">React Fundamentals</option>
							<option value="Node.js Backend">Node.js Backend</option>
						</select>
					</div>
					<div className="row">
						<label>Enrollment Date (YYYY-MM-DD)</label>
						<input placeholder="2025-09-10" value={form.enrollmentDate} onChange={(e) => setForm({ ...form, enrollmentDate: e.target.value })} />
					</div>
					<button type="submit">{editingId ? "Update" : "Add"} Student</button>
				</form>
			</div>
			<div className="card" style={{ marginTop: 16 }}>
				<table>
					<thead>
						<tr>
							<th>ID</th>
							<th>Name</th>
							<th>Email</th>
							<th>Course</th>
							<th>Enrollment Date</th>
							<th>Actions</th>
						</tr>
					</thead>
					<tbody>
						{students.map((s) => (
							<tr key={s.id}>
								<td>{s.id}</td>
								<td>{s.name}</td>
								<td>{s.email}</td>
								<td>{s.course}</td>
								<td>{s.enrollmentDate}</td>
								<td>
									<button onClick={() => handleEdit(s)}>Edit</button>
									<button onClick={() => handleDelete(s.id)}>Delete</button>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
}


