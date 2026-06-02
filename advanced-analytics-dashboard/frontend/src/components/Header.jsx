export default function Header({
  email
}) {
  const initials = email
    ?.charAt(0)
    ?.toUpperCase();

  return (
    <div className="header">
      <h1>Dashboard</h1>

      <div className="user-box">
        <div className="avatar">
          {initials}
        </div>

        <p>{email}</p>
      </div>
    </div>
  );
}