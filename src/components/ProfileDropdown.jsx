import { useState } from "react";
import { Link } from "react-router-dom";
import "../css/Profile.css";

const ProfileDropdown = () => {
  const [open, setOpen] = useState(false);

  const userRaw = localStorage.getItem("user");
  const user = userRaw ? JSON.parse(userRaw) : null;

  return (
    <div className="profile-container">
      <div
        onClick={() => setOpen((prev) => !prev)}
        className="profile-icon"
        aria-label="Profile menu"
      >
        👤
      </div>

      {open && (
        <div className="dropdown">
          {!user ? (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          ) : (
            <>
              <p><strong>Name:</strong> {user.name}</p>
              <p><strong>Email:</strong> {user.email}</p>

              <button
                onClick={() => {
                  localStorage.removeItem("user");
                  window.location.reload();
                }}
              >
                Logout
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default ProfileDropdown;