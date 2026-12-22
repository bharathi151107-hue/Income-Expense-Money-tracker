import React, { useState } from "react";
import { HeartPulse, Mail, Lock, Eye, EyeOff } from "lucide-react";
import api from "../api";

function LoginComponent({ onLogin, onRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please enter email and password.");
      return;
    }

    try {
      setLoading(true);

      const res = await api.post("/auth/login", {
        email,
        password
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      onLogin(res.data.user);
    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <div className="auth-brand">
        <div className="auth-logo">
          <HeartPulse size={35} />
        </div>
        <h1>MEDICARE</h1>
        <span>SMART MEDICINE REMINDER</span>
      </div>

      <div className="auth-heading">
        <h2>Welcome Back!</h2>
        <p>Login to manage your medicines.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <label>Email Address</label>
        <div className="input-wrapper">
          <Mail size={19} />
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <label>Password</label>
        <div className="input-wrapper">
          <Lock size={19} />
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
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

        {error && <div className="error-message">{error}</div>}

        <button className="primary-btn" type="submit" disabled={loading}>
          {loading ? "Signing In..." : "Sign In"}
        </button>
      </form>

      <div className="auth-switch">
        Don't have an account?
        <button onClick={onRegister}>Create Account</button>
      </div>

      <div className="auth-footer">
        Your health, our priority. ❤️
      </div>
    </div>
  );
}

export default LoginComponent;