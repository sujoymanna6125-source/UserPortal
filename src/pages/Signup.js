import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import developer from "../images/developer.png";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "../App.css";

// Reusable Components
import InputField from "../components/InputField";
import PasswordField from "../components/PasswordField";
import SubmitButton from "../components/SubmitButton";

const Signup = () => {
  const navigate = useNavigate();

  // ================== STATE ==================
  const [name, setName] = useState("");
  const [number, setNumber] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [strength, setStrength] = useState("");

  // ================== PASSWORD STRENGTH ==================
  const handlePasswordStrength = (value) => {
    const strongRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;
    const mediumRegex = /^(?=.*[A-Za-z])(?=.*\d).{6,}$/;

    if (strongRegex.test(value)) setStrength("Strong password 💪");
    else if (mediumRegex.test(value)) setStrength("Medium password ⚡");
    else setStrength("Weak password ❌ (use A-Z, a-z, 0-9, @)");
  };

  // ================== FORM SUBMIT ==================
  const handleSubmit = async (e) => {
    e.preventDefault();

    // --- Basic Validation ---
    const nameRegex = /^([A-Z][a-z]+)(\s[A-Z][a-z]+)*$/;
    if (!nameRegex.test(name)) {
      alert("Name must start with a capital letter (e.g., John Doe).");
      return;
    }

    if (number.length !== 10) {
      alert("Please enter a valid 10-digit mobile number.");
      return;
    }

    const gmailRegex = /^[a-z0-9._%+-]+@gmail\.com$/;
    if (!gmailRegex.test(email)) {
      alert("Please enter a valid Gmail address ending with @gmail.com.");
      return;
    }

    const strongPasswordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;
    if (!strongPasswordRegex.test(password)) {
      alert(
        "Password must be at least 8 characters long and include uppercase, lowercase, number, and special character."
      );
      return;
    }

    // --- Send data to backend ---
    const userData = { name, phone: number, email, password };

    try {
      const res = await fetch("http://localhost:5000/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData),
      });

      const data = await res.json();

      if (res.ok) {
        alert("✅ Signup successful!");
        // Store name in session storage
        sessionStorage.setItem("User_name", name);
        // Navigate after small delay
        setTimeout(() => navigate("/login"), 500);
      } else {
        alert("❌ " + (data.message || "Signup failed!"));
      }
    } catch (error) {
      console.error("Signup error:", error);
      alert("Something went wrong! Please try again.");
    }
  };

  // ================== RENDER ==================
  return (
    <div className="d-flex justify-content-center align-items-center vh-100 bg-col">
      <div
        className="heading text-center p-4 rounded shadow bg-white text-black"
        style={{ maxWidth: "500px" }}
      >
        <img src={developer} alt="logo" width="100" />
        <h4 className="mt-2 text-black">Create new account</h4>

        <form onSubmit={handleSubmit} className="mt-4 text-start ">
          <InputField
            type="text"
            icon="fa-user"
            placeholder="Name"
            value={name}
            onChange={(e) =>
              setName(e.target.value.replace(/[^A-Za-z\s]/g, ""))
            }
          />

          <InputField
            type="tel"
            icon="fa-phone"
            placeholder="+91"
            value={number}
            onChange={(e) => setNumber(e.target.value.replace(/[^0-9]/g, ""))}
          />

          <InputField
            type="email"
            icon="fa-envelope"
            placeholder="name@gmail.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <PasswordField
            value={password}
            placeholder="Create password"
            onChange={(e) => {
              setPassword(e.target.value);
              handlePasswordStrength(e.target.value);
            }}
            showStrength={true}
            strengthText={strength}
          />

          <SubmitButton text="Sign up" />

          <div className="text-center mt-3 text-black">
            <p>
              Already a member?{" "}
              <Link
                to="/login"
                className="text-col text-decoration-underline"
              >
                Login
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Signup;
