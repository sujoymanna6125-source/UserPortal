import React, { useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "../App.css";
import developer from "../images/developer.png";

import InputField from "../components/InputField";
import PasswordField from "../components/PasswordField";
import SubmitButton from "../components/SubmitButton";

const ResetPassword = () => {
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);

  const togglePassword = () => setShowPass(!showPass);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const gmailRegex = /^[a-z0-9._%+-]+@gmail\.com$/;
    if (/[A-Z]/.test(email)) {
      alert("Email cannot contain capital letters. Please use all lowercase.");
      return;
    }
    if (!gmailRegex.test(email)) {
      alert("Please enter a valid Gmail address ending with @gmail.com.");
      return;
    }

    const strongPasswordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;

    if (!strongPasswordRegex.test(newPassword)) {
      alert(
        "Password must be at least 8 characters long and include upper, lower, number, and special symbol."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      alert("Passwords do not match.");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, newPassword }),
      });

      const data = await response.json();

      if (response.ok) {
        alert("✅ Password reset successfully!");
        window.location.href = "/login";
      } else {
        alert("❌ " + data.message);
      }
    } catch (error) {
      console.error(error);
      alert("Something went wrong!");
    }
  };

  return (
    <div className="d-flex justify-content-center align-items-center vh-100 bg-col">
      <div
        className="heading text-white p-4 rounded bg-white text-black"
        style={{ width: "30rem", backgroundColor: "#aeb6bb" }}
      >
        <div className="text-center">
          <img src={developer} alt="Logo" style={{ width: "35%" }} />
          <h5 class=" fw-bold text-black mt-1">Reset your password</h5>
          <h6 class="text-secondary">
            Strong password including numbers, letters, and punctuation marks
            (minimum 8 characters)
          </h6>
        </div>

        <form onSubmit={handleSubmit}>
          <InputField
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            icon="fas fa-envelope"
          />

          <InputField
            type="password"
            placeholder="Enter new password"
            value={newPassword}
            maxLength={10}
            onChange={(e) => setNewPassword(e.target.value)}
            icon="fas fa-lock"
          />

          <PasswordField
            placeholder="Confirm new password"
            value={confirmPassword}
            maxLength={10}
            onChange={(e) => setConfirmPassword(e.target.value)}
            showPass={showPass}
            togglePassword={togglePassword}
          />
         <SubmitButton text="Reset password" />
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;
