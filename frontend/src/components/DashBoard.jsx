import React from "react";
import Sidebar from "./Sidebar";
import "./DashboardPage.css";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Header from "./Header";
const BANNER_BG_IMG = "/Frame (2).png";
const WELCOME_BEAR_IMG = "/beargif.gif";
const CONGRATS_BADGE_IMG = "/congrats.png";
const NOUNS_BG_IMG = "/noun.svg";
const STATEMENTS_BG_IMG = "/statement.svg";
const SPELLINGS_BG_IMG = "/spelling.svg";
const COMPREHENSION_BG_IMG = "/comprehension.svg";

const DashBoard = () => {
	const [username, setUsername] = useState("");

	useEffect(() => {
		const storedUsername = localStorage.getItem("username");
		if (storedUsername) {
			setUsername(storedUsername);
		}
	}, []);

	return (
		<div className="container-fluid p-0">
			<main className="min-vh-100">
				<Header />
				<div style={{ display: "flex", gap: "3rem" }}>
					<Sidebar activeLink='dashboard' />

					<div
						className='dashboard-grid'
						// style={{ display: "flex", flexDirection: "row" }}
					>
						<section className='welcome-banner'>
							<div className='banner-content-wrapper'>
								<img
									src={BANNER_BG_IMG}
									alt=''
									className='banner-background-image'
								/>
								<div className='banner-text-content'>
									<h2 className='banner-title'>
										Welcome Back,{username.toUpperCase() || "Guest"}!
									</h2>
									<p className='banner-description'>
										Lorem ipsum dolor sit amet, consectetur adipiscing elit.
										Pellentesque quam felis, maximus a ornare in, pellentesque
										eget turpis.
									</p>
								</div>
								<div className='banner-bear-container'>
									<img
										src={WELCOME_BEAR_IMG}
										alt='Welcome Bear'
										className='banner-bear'
									/>
								</div>
							</div>
							<div className='congrats-badge'>
								<p>CONGRATULATIONS</p>
								<img
									src={CONGRATS_BADGE_IMG}
									alt='Congratulations Badge'
								/>
								<span>LEVEL 1 - Super champ</span>
							</div>
						</section>

						<section className='my-classes-section'>
							<h1 className='section-title'>My Classes</h1>
							<div className='classes-grid'>
								<div className='class-card nouns'>
									<Link to='/nouns'>
										{" "}
										<img
											src={NOUNS_BG_IMG}
											alt='Nouns activity background'
											className='class-card-bg'
										/>
									</Link>
								</div>
								<div className='class-card statements'>
									<Link to='/statements'>
										{" "}
										<img
											src={STATEMENTS_BG_IMG}
											alt='Statements activity background'
											className='class-card-bg'
										/>
									</Link>
								</div>
								<div className='class-card spellings'>
									<img
										src={SPELLINGS_BG_IMG}
										alt='Spellings activity background'
										className='class-card-bg'
									/>
								</div>
								<div className='class-card comprehension'>
									<img
										src={COMPREHENSION_BG_IMG}
										alt='Comprehension activity background'
										className='class-card-bg'
									/>
								</div>
							</div>
						</section>

						<div className='activity-progress-wrapper'></div>
					</div>
				</div>

				<footer className='dashboard-footer'>
					<img
						src='footer.png'
						alt='Footer Decoration'
					/>
				</footer>
			</main>
		</div>
	);
};

export default DashBoard;
