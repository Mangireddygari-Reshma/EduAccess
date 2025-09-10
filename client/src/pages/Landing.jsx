import { Link } from "react-router-dom";
import usePageMeta from "../usePageMeta";

export default function Landing() {
	usePageMeta("EduPortal · Student Management", "Student management made simple for admins and students");
	return (
		<div>
			<header className="nav">
				<div className="nav-left">
					<div className="brand">
						<span className="brand-icon">🎓</span>
						<span className="brand-text">EduPortal</span>
					</div>
				</div>
				<div className="nav-right">
					<Link className="btn btn-outline" to="/login">Sign In</Link>
					<Link className="btn btn-primary" to="/signup">Get Started</Link>
				</div>
			</header>

			<section className="hero">
				<h1 className="hero-title">Student Management<br /><span className="accent">Made Simple</span></h1>
				<p className="hero-subtitle">A comprehensive platform for managing student records, courses, and educational data. Built for administrators and students alike.</p>
				<div className="hero-actions">
					<Link className="btn btn-primary lg" to="/signup">Start Your Journey</Link>
					<Link className="btn btn-outline lg" to="/login">Already Have an Account?</Link>
				</div>
			</section>
		</div>
	);
}


