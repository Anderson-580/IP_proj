import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

export default function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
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
      const response = await api.post(
        "/auth/login",
        formData
      );

      localStorage.setItem(
        "token",
        response.data.token
      );
      localStorage.setItem(
        "user",
        JSON.stringify(response.data.user)
      );

      navigate("/dashboard");
    } catch (error) {
      alert("Login Failed");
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
        <h1>Manage money with a calmer dashboard.</h1>
        <p>Track expenses, budgets, reports, and saving goals from one polished workspace.</p>
        <div className="mini-dashboard">
          <div><span>Total balance</span><strong>₹1,24,500</strong></div>
          <div><span>Savings</span><strong>₹42,900</strong></div>
          <div><span>Budget health</span><strong>86%</strong></div>
        </div>
      </div>
      <form
        onSubmit={handleSubmit}
        className="auth-card"
      >
        <span className="section-kicker">Welcome back</span>
        <h1>Login</h1>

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
            placeholder="Enter your password"
            onChange={handleChange}
            className="form-control"
            required
          />
        </label>

        <button className="primary-action full-width">
          Login
        </button>

        <p className="auth-switch">
          Don't have an account?{" "}
          <Link to="/register">
            Create one
          </Link>
        </p>
      </form>
    </div>
  );
}
