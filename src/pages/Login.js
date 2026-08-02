import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import developer from "../images/developer.png";
import InputField from "../components/InputField";
import PasswordField from "../components/PasswordField";
import SubmitButton from "../components/SubmitButton";
import "bootstrap/dist/css/bootstrap.min.css";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  // ================== FORM SUBMIT ==================
  const handleLogin = async (e) => {
    e.preventDefault();

    const gmailRegex = /^[a-z0-9._%+-]+@gmail\.com$/;
    if (!gmailRegex.test(email)) {
      alert("Please enter a valid Gmail address (ending with @gmail.com).");
      return;
    }

    if (password.trim().length === 0) {
      alert("Please enter your password.");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      console.log("Login response:", data);

      if (res.ok) {
        alert("✅ Login successful!");
        localStorage.setItem("User_email", data.email || email);
        navigate("/dashboard"); // or /dashboard if you prefer

      } else {
        alert("❌ " + (data.message || "Invalid credentials."));
      }
    } catch (error) {
      console.error("Login error:", error);
      alert("Something went wrong while logging in. Please try again later.");
    }
  };

  // ================== RENDER ==================
  return (
    <div className="d-flex justify-content-center align-items-center vh-100 bg-col">
      <div
        className="heading text-center p-4 rounded shadow bg-white text-black"
        style={{ maxWidth: "400px", width: "100%" }}
      >
        <img src={developer} alt="Developer" width="100" />
        <h5 className="fw-bold mb-3 mt-1">Welcome back</h5>
         <h6 className="mb-3 text-secondary">Enter your credentials to access your account</h6>

        <form onSubmit={handleLogin}>
          <InputField
            type="email"
            icon="fa-envelope"
            placeholder="Username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <PasswordField
            value={password}
            placeholder="Password"         
            onChange={(e) => setPassword(e.target.value)}
          />

          <div className="text-center mt-3">
            <button
              type="button"
              onClick={() => navigate("/reset")}
              className="btn btn-link text-col text-decoration-underline p-0"
            >
              Forgot your password?
            </button>
          </div>

          <SubmitButton text="Login" />

          <div className="text-center mt-3 ">
            <p className="mb-0">
              Don’t have an account?{" "}
              <button
                type="button"
                onClick={() => navigate("/signup")}
                className="btn btn-link text-col text-decoration-underline p-0"
              >
               Create an account
              </button>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
