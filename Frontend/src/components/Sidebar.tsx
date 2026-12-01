import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import {
  DashboardIcon,
  AssessmentIcon,
  SparklesIcon,
  HistoryIcon,
  UserIcon,
  LogoutIcon,
  MenuIcon,
  CloseIcon,
  CompassIcon,
} from "./Icons";

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleMenu = () => {
    setMobileOpen((previous) => !previous);
  };

  const closeMenu = () => {
    setMobileOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    sessionStorage.removeItem("recommendationResult");
    navigate("/login", { replace: true });
  };

  const navItems = [
    {
      to: "/dashboard",
      label: "Dashboard",
      icon: DashboardIcon,
    },
    {
      to: "/assessment",
      label: "Assessment",
      icon: AssessmentIcon,
    },
    {
      to: "/careers",
      label: "Explore Careers",
      icon: CompassIcon,
    },
    {
      to: "/agent",
      label: "AI Assistant",
      icon: SparklesIcon,
      badge: "AI",
    },
    {
      to: "/history",
      label: "History",
      icon: HistoryIcon,
    },
  ];

  return (
    <>
      {/* Mobile toggle button */}
      <button
        className={`mobile-menu-button ${mobileOpen ? "is-open" : ""}`}
        onClick={toggleMenu}
        aria-label="Toggle sidebar navigation"
      >
        {mobileOpen ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
      </button>

      {/* Overlay */}
      {mobileOpen && (
        <div
          className="sidebar-overlay"
          onClick={closeMenu}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`sidebar ${
          mobileOpen ? "mobile-sidebar-open" : ""
        }`}
      >
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="logo-icon">
            <CompassIcon size={22} />
          </div>

          <div className="sidebar-brand-text">
            <h2>CareerAI</h2>
            <span className="brand-subtext">Precision Guidance</span>
          </div>
        </div>

        {/* Section Label */}
        <div className="sidebar-section-label">Navigation</div>

        {/* Main Navigation */}
        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.to;

            return (
              <Link
                key={item.to}
                to={item.to}
                className={`sidebar-link ${isActive ? "active" : ""}`}
                onClick={closeMenu}
              >
                <span className="sidebar-link-icon">
                  <Icon size={19} />
                </span>
                <span className="sidebar-link-text">{item.label}</span>
                {item.badge && (
                  <span className="sidebar-pill-badge">{item.badge}</span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Section */}
        <div className="sidebar-bottom">
          <div className="sidebar-section-label">Account</div>

          <Link
            to="/profile"
            className={`sidebar-link ${
              location.pathname === "/profile" ? "active" : ""
            }`}
            onClick={closeMenu}
          >
            <span className="sidebar-link-icon">
              <UserIcon size={19} />
            </span>
            <span className="sidebar-link-text">Profile</span>
          </Link>

          <button
            className="sidebar-logout"
            onClick={() => {
              closeMenu();
              handleLogout();
            }}
          >
            <span className="sidebar-link-icon">
              <LogoutIcon size={19} />
            </span>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
