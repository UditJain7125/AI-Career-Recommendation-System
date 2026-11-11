import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { API_BASE_URL } from "../pages/config";
import { BellIcon } from "./Icons";
import UserAvatar from "./UserAvatar";

interface ProfileData {
  name: string;
  email?: string;
  profile_image?: string | null;
}

function Topbar() {
  const [profile, setProfile] = useState<ProfileData | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      return;
    }

    const fetchProfile = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/profile`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setProfile(response.data);
      } catch (error) {
        console.error("Topbar profile error:", error);
      }
    };

    fetchProfile();
  }, []);

  const imageUrl = profile?.profile_image
    ? `${API_BASE_URL}/${profile.profile_image}`
    : null;

  return (
    <header className="topbar">
      <div className="topbar-title-group">
        <h2>AI Career Intelligence</h2>
        <p>Data-driven career recommendations & personalized growth</p>
      </div>

      <div className="topbar-profile">
        {/* Notification pill */}
        <button
          className="notification-btn"
          aria-label="Notifications"
          title="Notifications"
        >
          <BellIcon size={18} />
          <span className="notification-dot" />
        </button>

        {/* User profile link */}
        <Link to="/profile" className="topbar-user-chip" title="View Profile">
          <UserAvatar
            name={profile?.name || "User"}
            src={imageUrl}
            size="sm"
          />
          <div className="topbar-user-info">
            <span className="topbar-user-name">{profile?.name || "Account"}</span>
            <span className="topbar-user-role">Student</span>
          </div>
        </Link>
      </div>
    </header>
  );
}

export default Topbar;
