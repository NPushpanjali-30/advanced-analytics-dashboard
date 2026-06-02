import { useState } from "react";

import { useNavigate } from "react-router-dom";

import { supabase } from "../supabaseClient";

export default function Signup() {
  const navigate = useNavigate();

  const [name, setName] = useState("");

  const [email, setEmail] = useState("");

  const [password, setPassword] =
    useState("");

  async function handleSignup() {
    const { error } =
      await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name
          }
        }
      });

    if (error) {
      alert(error.message);
      return;
    }

    alert("Signup Successful");

    navigate("/login");
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <h2>Sign Up</h2>

        <input
          placeholder="Full Name"
          onChange={(e) =>
            setName(e.target.value)
          }
        />

        <input
          type="email"
          placeholder="Email"
          onChange={(e) =>
            setEmail(e.target.value)
          }
        />

        <input
          type="password"
          placeholder="Password"
          onChange={(e) =>
            setPassword(e.target.value)
          }
        />

        <button onClick={handleSignup}>
          Register
        </button>
      </div>
    </div>
  );
}