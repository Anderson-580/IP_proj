import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

export default function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await api.post("/auth/register", formData);

      alert("Registration Successful");

      navigate("/login");
    } catch (error) {
      alert("Registration Failed");
      console.log(error);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-preview">
        <div className="brand-lockup">
          <div className="brand-mark">F</div>
          <h2>FinSet</h2>
        </div>
        <h1>Start with clean numbers and clearer decisions.</h1>
        <p>Create your workspace, then build spending reports and goals as your activity grows.</p>
        <div className="mini-dashboard">
          <div><span>Reports</span><strong>CSV + Print</strong></div>
          <div><span>Goals</span><strong>Live progress</strong></div>
          <div><span>Budget</span><strong>Monthly limit</strong></div>
        </div>
      </div>
      <form
        onSubmit={handleSubmit}
        className="auth-card"
      >
        <span className="section-kicker">New workspace</span>
        <h1>Register</h1>

        <label className="field-label">
          Name
          <input
            type="text"
            name="name"
            placeholder="Your name"
            onChange={handleChange}
            className="form-control"
            required
          />
        </label>

        <label className="field-label">
          Email
          <input
            type="email"
            name="email"
            placeholder="you@example.com"
            onChange={handleChange}
            className="form-control"
            required
          />
        </label>

        <label className="field-label">
          Password
          <input
            type="password"
            name="password"
            placeholder="Create a password"
            onChange={handleChange}
            className="form-control"
            required
          />
        </label>

        <button className="primary-action full-width">
          Register
        </button>

        <p className="auth-switch">
          Already have an account?{" "}
          <Link to="/login">
            Back to login
          </Link>
        </p>
      </form>
    </div>
  );
}
