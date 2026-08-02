// src/components/SubmitButton.jsx
import React from "react";

const SubmitButton = ({ text, color = "danger", size = "fs-5 fw-bold" }) => (
  <div className="d-flex justify-content-center mt-4">
    <button type="submit" className={`btn btn-${color} px-4 py-2 ${size}`}>
      {text}
    </button>
  </div>
);

export default SubmitButton;
