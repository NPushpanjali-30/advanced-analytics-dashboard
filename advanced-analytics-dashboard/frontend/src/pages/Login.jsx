import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";
import "./Login.css";

export default function Login() {
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    const checkSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session) {
        navigate("/overview");
      }
    };

    checkSession();
  }, [navigate]);

  async function handleRegister() {
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    const { error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    });

    setLoading(false);

    if (signUpError) {
      setError(signUpError.message);
      return;
    }

    // Registration successful
    setMessage("Registration successful. Please login.");

    // Clear form
    setEmail("");
    setPassword("");
    setConfirmPassword("");

    // Switch to login mode
    setIsRegister(false);
  }

  async function handleLogin() {
    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    setLoading(false);

    if (error) {
      if (error.message.includes("Invalid login credentials")) {
        setError("Incorrect email or password.");
      } else if (error.message.includes("Email not confirmed")) {
        setError(
          "Email confirmation is enabled. Disable it in Supabase Authentication Settings."
        );
      } else {
        setError(error.message);
      }
      return;
    }

    if (data?.session) {
      navigate("/overview");
    }
  }

  async function handleSubmit() {
    setError("");
    setMessage("");

    if (!email || !password) {
      setError("Please fill in all required fields.");
      return;
    }

    if (isRegister) {
      if (!confirmPassword) {
        setError("Please confirm your password.");
        return;
      }

      await handleRegister();
    } else {
      await handleLogin();
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") {
      handleSubmit();
    }
  }

  function toggleMode() {
    setError("");
    setMessage("");

    setEmail("");
    setPassword("");
    setConfirmPassword("");

    setIsRegister(!isRegister);
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <h1>Analytics Dashboard</h1>

        <h2>
          {isRegister ? "Create Account" : "Welcome Back"}
        </h2>

        {error && (
          <p className="error-message">
            {error}
          </p>
        )}

        {message && (
          <p className="success-message">
            {message}
          </p>
        )}

        <input
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(e) =>
            setEmail(e.target.value)
          }
          onKeyDown={handleKeyDown}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) =>
            setPassword(e.target.value)
          }
          onKeyDown={handleKeyDown}
        />

        {isRegister && (
          <input
            type="password"
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) =>
              setConfirmPassword(
                e.target.value
              )
            }
            onKeyDown={handleKeyDown}
          />
        )}

        <button
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading
            ? "Please wait..."
            : isRegister
            ? "Register"
            : "Login"}
        </button>

        <p className="toggle-text">
          {isRegister
            ? "Already have an account?"
            : "Don't have an account?"}

          <span
            className="toggle-link"
            onClick={toggleMode}
          >
            {isRegister
              ? " Login"
              : " Register"}
          </span>
        </p>
      </div>
    </div>
  );
}