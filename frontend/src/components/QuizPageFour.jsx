import React from "react";
import Header from "./Header";
import "./DashboardPage.css";
import "bootstrap/dist/css/bootstrap.min.css";

const FOOTER_IMG = "/Group 21.png";

const QuizPageFour = () => {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <main className="flex-grow-1">
        <div className="container-fluid px-0">
          <div className="row g-0">
            <div className="col-12">
              <img src={require("../../public/noun1_frame.svg")} alt="Full Width Image" className="img-fluid w-100" />
            </div>
            <div className="col-12 text-center py-3">
              <h1 className="display-4 fw-bold text-light">Basic Text</h1>
            </div>
          </div>
        </div>
      </main>
      <footer className="fixed-bottom bg-dark text-light py-3">
        <div className="container-fluid px-0">
          <img src={FOOTER_IMG} alt="Footer" className="img-fluid w-100" />
        </div>
      </footer>
    </div>
  );
};

export default QuizPageFour;