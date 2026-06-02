import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { supabase } from "../supabaseClient";

export default function ProtectedRoute({ children }) {
  const [session, setSession] = useState(undefined);

  useEffect(() => {
    // ✅ First get current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session ?? null);
    });

    // ✅ Then listen for any changes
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