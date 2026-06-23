
import { useState } from "react";
// REAL (disabled): import { supabase } from "../supabase";

export default function Settings() {
  const [email,  setEmail]  = useState("");
  const [apiKey, setApiKey] = useState("");

  async function inviteUser() {
    alert("Invite sent to " + email);
  }

  async function generateKey() {
    const key = crypto.randomUUID();
    setApiKey(key);
    // REAL (disabled): await supabase.from("api_keys").insert({ key });
    // DEMO: key is stored in state only
  }

  return (
    <div className="dashboard">
      <h2>Settings</h2>

      <div className="card">
        <h3>Invite Team Member</h3>
        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button onClick={inviteUser}>Invite</button>
      </div>

      <div className="card">
        <h3>API Key</h3>
        <button onClick={generateKey}>Generate API Key</button>
        <p>{apiKey}</p>
      </div>
    </div>
  );
}