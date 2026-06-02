import { useState, useEffect } from "react";
import Layout from "../components/Layout";
import { supabase } from "../supabaseClient";
import toast, { Toaster } from "react-hot-toast";
import { Camera, Save, Lock } from "lucide-react";
import "./Profile.css";

export default function Profile() {
  const [profile, setProfile] = useState({ full_name: "", email: "", avatar_url: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  async function fetchProfile() {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();
      setProfile(data || { full_name: "", email: user.email, avatar_url: "" });
    }
    setLoading(false);
  }

  async function saveProfile() {
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();

    const { error } = await supabase
      .from("profiles")
      .update({ full_name: profile.full_name })
      .eq("id", user.id);

    if (error) {
      toast.error("Failed to save profile");
    } else {
      toast.success("Profile updated!");
    }
    setSaving(false);
  }

  async function changePassword() {
    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    const { error } = await supabase.auth.updateUser({ password: newPassword });

    if (error) {
      toast.error("Failed to change password");
    } else {
      toast.success("Password changed!");
      setNewPassword("");
    }
  }

  async function uploadAvatar(e) {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const { data: { user } } = await supabase.auth.getUser();
    const fileExt = file.name.split(".").pop();
    const filePath = `${user.id}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(filePath, file, { upsert: true });

    if (uploadError) {
      toast.error("Failed to upload avatar");
      setUploading(false);
      return;
    }

    const { data } = supabase.storage.from("avatars").getPublicUrl(filePath);

    await supabase
      .from("profiles")
      .update({ avatar_url: data.publicUrl })
      .eq("id", user.id);

    setProfile({ ...profile, avatar_url: data.publicUrl });
    toast.success("Avatar updated!");
    setUploading(false);
  }

  if (loading) return <Layout title="Profile"><div className="profile-loading">Loading...</div></Layout>;

  const initial = profile.email?.charAt(0).toUpperCase() || "U";

  return (
    <Layout title="Profile">
      <Toaster position="top-right" />

      <div className="profile-container">

        {/* Avatar */}
        <div className="profile-card">
          <h3>Profile Picture</h3>
          <div className="avatar-section">
            <div className="avatar-wrapper">
              {profile.avatar_url ? (
                <img src={profile.avatar_url} className="profile-avatar-img" alt="avatar" />
              ) : (
                <div className="profile-avatar-placeholder">{initial}</div>
              )}
              <label className="avatar-upload-btn">
                <Camera size={14} />
                <input type="file" accept="image/*" onChange={uploadAvatar} hidden />
              </label>
            </div>
            <div>
              <p className="profile-name">{profile.full_name || "No name set"}</p>
              <p className="profile-email-text">{profile.email}</p>
              {uploading && <p style={{ color: "#6366f1", fontSize: "0.8rem" }}>Uploading...</p>}
            </div>
          </div>
        </div>

        {/* Edit Name */}
        <div className="profile-card">
          <h3>Personal Info</h3>
          <div className="profile-field">
            <label>Full Name</label>
            <input
              className="profile-input"
              value={profile.full_name || ""}
              onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
              placeholder="Enter your full name"
            />
          </div>
          <div className="profile-field">
            <label>Email</label>
            <input
              className="profile-input disabled"
              value={profile.email || ""}
              disabled
            />
            <small>Email cannot be changed</small>
          </div>
          <button className="profile-save-btn" onClick={saveProfile} disabled={saving}>
            <Save size={15} />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>

        {/* Change Password */}
        <div className="profile-card">
          <h3>Change Password</h3>
          <div className="profile-field">
            <label>New Password</label>
            <input
              className="profile-input"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password (min 6 chars)"
            />
          </div>
          <button className="profile-save-btn" onClick={changePassword}>
            <Lock size={15} />
            Change Password
          </button>
        </div>

      </div>
    </Layout>
  );
}