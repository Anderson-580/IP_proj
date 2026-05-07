import { useNavigate } from "react-router-dom";

export default function Navbar({ theme, user, onToggleTheme }) {
  const navigate = useNavigate();
  const displayName = user?.name || "User";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "U";

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav className="topbar">
      <div>
        <h1>Welcome back!</h1>
        <p>It is the best time to manage your finances.</p>
      </div>
      
      <div className="topbar-actions">
        <button
          className="theme-toggle"
          onClick={onToggleTheme}
          title="Toggle theme"
          aria-label="Toggle theme"
        >
          <span>{theme === "dark" ? "Light" : "Dark"}</span>
          <i></i>
        </button>
        <div className="profile-chip">
          <div className="avatar">{initials}</div>
          <div>
            <p>{displayName}</p>
          </div>
        </div>
        <button onClick={logout} className="ghost-action">
          Log out
        </button>
      </div>
    </nav>
  );
}
