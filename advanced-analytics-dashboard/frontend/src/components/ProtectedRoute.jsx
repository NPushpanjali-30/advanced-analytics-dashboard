import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { supabase } from "../supabaseClient";

export default function ProtectedRoute({ children }) {
  const [session, setSession] = useState(undefined);

  useEffect(() => {
    // Checks localStorage for demo session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session ?? null);
    });

    // REAL: supabase.auth.onAuthStateChange fires on token refresh etc.
    // In demo mode the mock returns a no-op unsubscribe, so this is safe:
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session ?? null);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  if (session === undefined) {
    return (
      <div style={{
        display: "flex", justifyContent: "center",
        alignItems: "center", height: "100vh", color: "#6b7280"
      }}>
        Loading...
      </div>
    );
  }

  if (session === null) return <Navigate to="/login" replace />;

  return children;
}