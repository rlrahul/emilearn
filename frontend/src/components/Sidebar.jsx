import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
	LuLayoutDashboard,
	LuBook,
	LuCalendarDays,
	LuUsers,
	LuUser,
} from "react-icons/lu";
import NavItem from "./NavItem";

// Dynamically load Bootstrap CSS & JS via CDN (universal method)
const loadBootstrap = () => {
	const css = document.createElement("link");
	css.rel = "stylesheet";
	css.href = "https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css";
	css.integrity = "sha384-QWTKZyjpPEjISv5WaRU9OFeRpok6YctnYmDr5pNlyT2bRjXh0JMhjY6hW+ALEwIH";
	css.crossOrigin = "anonymous";
	document.head.appendChild(css);

	const js = document.createElement("script");
	js.src = "https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js";
	js.integrity = "sha384-w76A2z02tPqdjfu2O2F3cHu91W+Xp+5x1L1YFBs2rjZV0h+XjCk5x0f5rJGpXh0E";
	js.crossOrigin = "anonymous";
	document.body.appendChild(js);
};

const UPGRADE_BADGE_IMG = "Medal.png";

const Sidebar = ({ activeLink }) => {
	const navigate = useNavigate();

	useEffect(() => {
		loadBootstrap();
	}, []);

	const isLinkActive = (linkName) => activeLink === linkName;

	const handleLogout = () => {
		localStorage.removeItem("authToken");
		navigate("/logout");
	};

	const linkStyles = {
		fontSize: "20px",
		paddingLeft: "1rem",
		paddingRight: "1rem",
		transition: "background-color 0.3s, color 0.3s"
	};

	const activeStyles = {
		backgroundColor: "rgb(0, 159, 213)",
		color: "white",
	};

	return (
		<div
			className="sidebar-wrapper h-100"
			style={{
				background: "#ffffff",
				borderRight: "1px solid rgba(0, 0, 0, 0.125)",
			}}
		>
			<div className="list-group list-group-flush h-100" style={{ paddingBottom: "1.2rem 0" }}>
				

				{/* <Link
					to="/home"
					className={`list-group-item list-group-item-action mb-3 p-3 ${isLinkActive("home") ? "active" : ""}`}
					style={{ ...linkStyles, ...(isLinkActive("home") ? activeStyles : {}) }}
				>
					<div className="d-flex w-100 justify-content-between align-items-center">
						<div className="d-flex align-items-center">
							<span className="nav-icon me-2">
								<LuBook />
							</span>
							My class
						</div>
					</div>
				</Link> */}

				<NavItem label='Dashboard' iconSrc='ic_dashboard.svg' to='/dash'/>
				<NavItem label='My class' iconSrc='ic_myclass.svg' to='/home'/>
				<NavItem label='completed class' iconSrc='ic_completedclass.svg' to='/upcoming-class'/>
				<NavItem label='instructors' iconSrc='ic_instructors.svg' to='#'/>
				<NavItem label='profile' iconSrc='ic_profile.svg' to='#'/>

				{/* <Link
					to="/upcoming-class"
					className={`list-group-item list-group-item-action mb-3 p-3 ${isLinkActive("upcoming") ? "active" : ""}`}
					style={{ ...linkStyles, ...(isLinkActive("upcoming") ? activeStyles : {}) }}
				>
					<div className="d-flex w-100 justify-content-between align-items-center">
						<div className="d-flex align-items-center">
							<span className="nav-icon me-2">
								<LuCalendarDays />
							</span>
							Upcoming class
						</div>
					</div>
				</Link> */}

				{/* <Link
					to="#"
					className={`list-group-item list-group-item-action mb-3 p-3 ${isLinkActive("instructors") ? "active" : ""}`}
					style={linkStyles}
				>
					<div className="d-flex w-100 justify-content-between align-items-center">
						<div className="d-flex align-items-center">
							<span className="nav-icon me-2">
								<LuUsers />
							</span>
							Instructors
						</div>
					</div>
				</Link> */}

				{/* <Link
					to="#"
					className={`list-group-item list-group-item-action mb-3 p-3 ${isLinkActive("profile") ? "active" : ""}`}
					style={linkStyles}
				>
					<div className="d-flex w-100 justify-content-between align-items-center">
						<div className="d-flex align-items-center">
							<span className="nav-icon me-2">
								<LuUser />
							</span>
							Profile
						</div>
					</div>
				</Link> */}
							<div className="p-2 mt-5">
					<div
						className="mt-4 p-3 rounded-3"
						style={{
							background: "linear-gradient(135deg, #009fd5, #007bff)",
							color: "white",
						}}
					>
						<img
							src={UPGRADE_BADGE_IMG}
							alt="Pro Badge"
							className="img-fluid mb-3 d-block mx-auto"
							style={{ maxWidth: "80px" }}
						/>
						<h5 className="text-center mb-3 py-3">Upgrade your Account to Pro</h5>
						<p className="text-center text-white-50 mb-4">
							Upgrade to premium to get premium features
						</p>
						<div className="d-grid gap-2">
							<Link
								to="/upgrade"
								className="btn btn-light"
								style={{
									fontWeight: "600",
									color: "#009fd5",
									transition: "all 0.3s ease",
								}}
							>
								Upgrade
							</Link>
							<button
								className="btn btn-outline-light"
								onClick={handleLogout}
								style={{
									fontWeight: "600",
									transition: "all 0.3s ease",
								}}
							>
								Logout
							</button>
						</div>
					</div>
				</div>
			</div>


		</div>
	);
};

export default Sidebar;
