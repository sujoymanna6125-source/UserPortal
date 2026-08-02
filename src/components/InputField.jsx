// src/components/InputField.jsx
import React from "react";

const InputField = ({
  type = "text",
  icon,
  placeholder,
  value,
  onChange,
  maxLength,
  required = true,
}) => {
  return (
    <div className="input-group mt-3">
      {icon && (
        <span className="input-group-text">
          <i className={`fas ${icon}`}></i>
        </span>
      )}

      <input
  type={type}
  className="form-control"
  placeholder={placeholder}
  value={value}
  onChange={onChange}
  maxLength={maxLength}
  required={required}
  style={{ backgroundColor: "#f5f7fa" }}
/>

    </div>
  );
};

export default InputField;
