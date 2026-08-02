import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import developer from "../images/developer.png";
import InputField from "../components/InputField";
import PasswordField from "../components/PasswordField";
import SubmitButton from "../components/SubmitButton";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "../App.css";

const ResetPassword = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPass, setShowPass] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [loading, setLoading] = useState(false);

  const togglePassword = () => {
    setShowPass(!showPass);
  };
  // ---------------- Email Validation ----------------
  const validateEmail = () => {
    const gmailRegex = /^[a-z0-9._%+-]+@gmail\.com$/;

    if (/[A-Z]/.test(email)) {
      alert("Email cannot contain uppercase letters.");
      return false;
    }

    if (!gmailRegex.test(email)) {
      alert("Please enter a valid Gmail address.");
      return false;
    }

    return true;
  };

  // ---------------- Send OTP ----------------

  const sendOtp = async () => {
    if (!validateEmail()) return;
    try {
      setLoading(true);
      const response = await fetch("http://localhost:5000/api/send-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      setLoading(false);

      if (response.ok) {
        setOtpSent(true);
        alert(data.message);
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.log(error);
      setLoading(false);
      alert("Server Error");
    }
  };

  // ---------------- Verify OTP ----------------

  const verifyOtp = async () => {
    if (otp.length !== 4) {
      return alert("Please enter a valid 4-digit OTP.");
    }

    try {
      const response = await fetch("http://localhost:5000/api/verify-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          otp,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setOtpVerified(true);
        alert("OTP Verified Successfully.");
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.log(error);
      alert("Server Error");
    }
  };

  // ---------------- Reset Password ----------------

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!otpVerified) {
      return alert("Please verify OTP first.");
    }

    const strongPassword =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;

    if (!strongPassword.test(newPassword)) {
      return alert(
        "Password must contain uppercase, lowercase, number, special character and minimum 8 characters."
      );
    }

    if (newPassword !== confirmPassword) {
      return alert("Passwords do not match.");
    }

    try {
      const response = await fetch("http://localhost:5000/api/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          newPassword,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert("Password Reset Successfully.");
        navigate("/login");
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.log(error);
      alert("Server Error");
    }
  };

  return (
    <div className="d-flex justify-content-center align-items-center vh-100 bg-col">
      <div
        className="bg-white rounded p-4 shadow"
        style={{ width: "30rem" }}
      >
        <div className="text-center mb-4">
          <img
            src={developer}
            alt="Developer"
            style={{ width: "35%" }}
          />

          <h4 className="fw-bold mt-2">
            Reset Your Password
          </h4>

          <p className="text-secondary">
            Verify your email using OTP before resetting your password.
          </p>
        </div>

        <form onSubmit={handleSubmit}>

          {/* Email */}

          <InputField
            type="email"
            placeholder="Enter your Gmail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            icon="fas fa-envelope"
            disabled={otpVerified}
          />

          {/* Send OTP */}

          {!otpVerified && (
            <button
              type="button"
              className="btn btn-primary w-100 mb-3"
              onClick={sendOtp}
            >
              {loading ? "Sending..." : "Send OTP"}
            </button>
          )}

          {/* OTP */}

          {otpSent && !otpVerified && (
            <>
              <InputField
                type="text"
                placeholder="Enter 4-digit OTP"
                value={otp}
                maxLength={4}
                onChange={(e) => setOtp(e.target.value)}
                icon="fas fa-key"
              />

              <button
                type="button"
                className="btn btn-success w-100 mb-3"
                onClick={verifyOtp}
              >
                Verify OTP
              </button>
            </>
          )}

          {/* Password */}

          <InputField
            type="password"
            placeholder="New Password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            icon="fas fa-lock"
            disabled={!otpVerified}
          />

          {/* Confirm Password */}

          <PasswordField
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            showPass={showPass}
            togglePassword={togglePassword}
            disabled={!otpVerified}
          />

          <SubmitButton
            text="Reset Password"
            disabled={!otpVerified}
          />
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;