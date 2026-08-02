import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";

const Welcome = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  // Fetch user info when component loads
  useEffect(() => {
    const storedEmail = localStorage.getItem("User_email");
    if (!storedEmail) {
      navigate("/login");
      return;
    }

    const fetchUser = async () => {
      try {
        const response = await fetch(
          `http://localhost:5000/api/user?email=${storedEmail}`
        );

        const data = await response.json();
        console.log("API Response:", data); // Debugging

        // Extract name safely from any backend format
        const extractedName =
          data?.name ||
          data?.user?.name ||
          data?.data?.name ||
          data?.data?.user?.name ||
          "";
        if (extractedName) {
          setUsername(extractedName);
        } else {
          console.warn("Name not found in response");
        }
      } catch (error) {
        console.error("Error fetching user:", error);
      }
    };

    fetchUser();
  }, [navigate]);

  const handleGetStarted = () => navigate("/dashboard");

  const handleLogout = () => {
    localStorage.removeItem("User_email");
    navigate("/login");
  };

  return (
    <div style={{ fontFamily: "'Poppins', sans-serif" }}>
      {/* Navbar */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm py-3">
        <div className="container">
          <Link className="navbar-brand fw-bold">
            MySite
          </Link>

          <div className="ms-auto d-flex align-items-center gap-3">
            {username && (
              <span className="navbar-text text-white fw-semibold">
                Hi, {username.split(" ")[0]} 👋
              </span>
            )}
            <button
              className="btn btn-danger btn-sm px-3"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div
        className="d-flex flex-column justify-content-center align-items-center text-center vh-100"
        style={{
          background: "linear-gradient(135deg, #4e54c8, #8f94fb)",
          color: "white",
          padding: "20px",
        }}
      >
        <div className="bg-dark bg-opacity-50 p-5 rounded-4 shadow-lg">
          <h1 className="fw-bold mb-3">
            👋 Welcome to Mysite
          </h1>
          <p className="lead mb-4">
            Explore your personal dashboard, manage your profile, and much more.
          </p>
          <button
            onClick={handleGetStarted}
            className="btn btn-light fw-bold px-4 py-2 rounded-pill"
          >
            Get Started
          </button>
        </div>
      </div>
    </div>
  );
};

export default Welcome;
