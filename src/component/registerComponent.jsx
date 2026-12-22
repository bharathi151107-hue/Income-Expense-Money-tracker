import React, { useState } from "react";
import { HeartPulse, User, Mail, Lock, Eye, EyeOff } from "lucide-react";
import api from "../api";

function RegisterComponent({ onLogin, onRegister }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await api.post("/auth/register", {
        name: form.name,
        email: form.email,
        password: form.password
      });

      alert("Registration successful! Please login.");
      if (onRegister) onRegister();
      else if (onLogin) onLogin();
    } catch (err) {
      setError(
        err.response?.data?.message || "Registration failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card register-card">
      <div className="auth-brand">
        <div className="auth-logo">
          <HeartPulse size={35} />
        </div>
        <h1>MEDICARE</h1>
        <span>SMART MEDICINE REMINDER</span>
      </div>

      <div className="auth-heading">
        <h2>Create Account</h2>
        <p>Join us and take care of your health.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <label>Full Name</label>
        <div className="input-wrapper">
          <User size={19} />
          <input
            name="name"
            placeholder="Enter your full name"
            value={form.name}
            onChange={handleChange}
            required
          />
        </div>

        <label>Email Address</label>
        <div className="input-wrapper">
          <Mail size={19} />
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={handleChange}
            required
          />
        </div>

        <label>Password</label>
        <div className="input-wrapper">
          <Lock size={19} />
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="Minimum 6 characters"
            value={form.password}
            onChange={handleChange}
            required
          />
          <button
            type="button"
            className="eye-btn"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
          </button>
        </div>

        <label>Confirm Password</label>
        <div className="input-wrapper">
          <Lock size={19} />
          <input
            type={showPassword ? "text" : "password"}
            name="confirmPassword"
            placeholder="Confirm your password"
            value={form.confirmPassword}
            onChange={handleChange}
            required
          />
        </div>

        {error && <div className="error-message">{error}</div>}

        <button className="primary-btn" disabled={loading}>
          {loading ? "Creating Account..." : "Create Account"}
        </button>
      </form>

      <div className="auth-switch">
        Already have an account?
        <button onClick={onLogin}>Sign In</button>
      </div>

      <div className="auth-footer">
        Your health, our priority. ❤️
      </div>
    </div>
  );
}

export default RegisterComponent;