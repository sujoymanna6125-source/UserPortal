// src/components/PasswordField.jsx
import React, { useState } from "react";

const PasswordField = ({
  value,
  onChange,
  placeholder,
  showStrength = false,
  strengthText = "",
  maxLength,   
}) => {
  const [showPass, setShowPass] = useState(false);

  return (
    <div className="mt-3">
      <div className="input-group">
        <span className="input-group-text">
          <i className="fas fa-lock"></i>
        </span>
        <input
          type={showPass ? "text" : "password"}
        
          className="form-control"
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          maxLength={maxLength}
          style={{ backgroundColor: "#f5f7fa" }}
          required
        />
        <button
          type="button"
          className="btn btn-info"
          onClick={() => setShowPass(!showPass)}
        >
          <i className={`fa ${showPass ? "fa-eye-slash" : "fa-eye"}`}></i>{" "}
          <span>{showPass ? "Hide" : "Show"}</span>
        </button>
      </div>

      {showStrength && strengthText && (
        <small
          style={{
            display: "block",
            marginTop: "5px",
            fontWeight: "500",
            color: strengthText.includes("Strong")
              ? "green"
              : strengthText.includes("Medium")
              ? "orange"
              : "red",
          }}
        >
          {strengthText}
        </small>
      )}
    </div>
  );
};

export default PasswordField;
