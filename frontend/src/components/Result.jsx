import React, { useEffect, useState } from "react";
import Header from "./Header";

const Result = () => {
  const [username, setUsername] = useState("");

  useEffect(() => {
    const storedUsername = localStorage.getItem("username");
    if (storedUsername) {
      setUsername(storedUsername);
    }
  }, []);

  return (
    <div style={{ backgroundColor: "white", minHeight: "100vh", fontFamily: "'Comic Neue', sans-serif" }}>
      {/* Bootstrap 5 CDN */}
      <link
        href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css"
        rel="stylesheet"
        integrity="sha384-ENjdO4Dr2bkBIFxQpeoY9zUWmJ0sM0EI5Bsr3f6ZrZZj8t1H3VnYJbxI1Rw1JdBL"
        crossOrigin="anonymous"
      />

      <Header />

      {/* Top Banner */}
      <img src="/nounf.svg" alt="Header Background" className="img-fluid w-100" />

      {/* Centered Content */}
      <div className="d-flex justify-content-center align-items-center flex-column text-center" style={{ minHeight: "60vh" }}>
        <img src="/badge.jpg" alt="Badge" style={{ width: "120px", marginBottom: "30px" }} />
        <p className="fw-bold" style={{ fontSize: "36px", fontFamily: "'Sen', sans-serif" }}>
          YOU HAVE SUCCESSFULLY  <br/>COMPLETED <span style={{ color: "#0AAAE1" }}>NOUN</span>
        </p>
        <button
          className="btn text-white fw-bold"
          style={{
            backgroundColor: "#0AAAE1",
            padding: "12px 35px",
            fontFamily: "'Sen', sans-serif",
            fontSize: "16px",
            borderRadius: "6px",
            marginTop: "20px",
          }}
          onClick={() => (window.location.href = "/dash")}
        >
          FINISH
        </button>
      </div>

      {/* Footer */}
      <footer className="mt-auto">
        <img src="/footer.png" alt="Footer" className="img-fluid w-100" />
      </footer>
    </div>
  );
};

export default Result;
