import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeftIcon, CompassIcon } from "../components/Icons";
import { API_BASE_URL } from "../pages/config";

function Auth() {
  const navigate = useNavigate();
  const location = useLocation();

  const [isLogin, setIsLogin] = useState(
    location.pathname === "/login"
  );

  // =========================================
  // SIGNUP STATE
  // =========================================

  const [name, setName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [education, setEducation] = useState("");
  const [course, setCourse] = useState("");
  const [graduationYear, setGraduationYear] = useState("");

  // =========================================
  // LOGIN STATE
  // =========================================

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // =========================================
  // COMMON STATE
  // =========================================

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Keep in sync with route
  useEffect(() => {
    setIsLogin(location.pathname === "/login");
    setError("");
  }, [location.pathname]);

  const switchToLogin = () => {
    setError("");
    setIsLogin(true);
    navigate("/login");
  };

  const switchToSignup = () => {
    setError("");
    setIsLogin(false);
    navigate("/signup");
  };

  // =========================================
  // SIGNUP HANDLER
  // =========================================

  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await axios.post(`${API_BASE_URL}/signup`, {
        name,
        email: signupEmail,
        password: signupPassword,
        education: education || null,
        course: course || null,
        graduation_year: graduationYear ? Number(graduationYear) : null,
      });

      alert("Account created successfully! Please sign in with your credentials.");
      setLoginEmail(signupEmail);
      setLoginPassword("");
      setIsLogin(true);
      navigate("/login");
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.detail || "Signup failed. Please try again."
        );
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  // =========================================
  // LOGIN HANDLER
  // =========================================

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await axios.post(`${API_BASE_URL}/login`, {
        email: loginEmail,
        password: loginPassword,
      });

      const token = response.data.access_token;
      localStorage.setItem("token", token);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.detail || "Login failed. Please verify credentials."
        );
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      {/* Back to Home Button */}
      <Link to="/" className="auth-home-arrow" aria-label="Back to home">
        <ArrowLeftIcon size={18} />
      </Link>

      <div
        className={`auth-flip-container ${
          isLogin ? "auth-flipped" : ""
        }`}
      >
        <div className="auth-flip-card">
          {/* =====================================================
              SIGNUP - FRONT
          ===================================================== */}
          <section className="auth-card auth-flip-front">
            <div className="auth-header">
              <div className="auth-header-mark">
                <CompassIcon size={24} />
              </div>
              <h1>CareerAI Platform</h1>
              <p>Create your profile to unlock calibrated career matching.</p>
            </div>

            {/* Segmented Switcher */}
            <div className="auth-tab-switch">
              <button
                type="button"
                className={`auth-tab-pill ${!isLogin ? "active" : ""}`}
                onClick={switchToSignup}
              >
                Create Account
              </button>
              <button
                type="button"
                className={`auth-tab-pill ${isLogin ? "active" : ""}`}
                onClick={switchToLogin}
              >
                Sign In
              </button>
            </div>

            <div className="auth-form">
              <h2>Join CareerAI</h2>
              <p className="auth-subtitle">
                Enter your academic details to get started.
              </p>

              <form onSubmit={handleSignup}>
                <div className="form-group">
                  <label htmlFor="signup-name">Full Name</label>
                  <input
                    id="signup-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Udit Jain"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="signup-email">Email Address</label>
                  <input
                    id="signup-email"
                    type="email"
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    placeholder="name@example.com"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="signup-password">Password</label>
                  <input
                    id="signup-password"
                    type="password"
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    required
                  />
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label htmlFor="signup-education">Education</label>
                    <input
                      id="signup-education"
                      type="text"
                      value={education}
                      onChange={(e) => setEducation(e.target.value)}
                      placeholder="e.g. Bachelor's"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="signup-year">Grad Year</label>
                    <input
                      id="signup-year"
                      type="number"
                      value={graduationYear}
                      onChange={(e) => setGraduationYear(e.target.value)}
                      placeholder="e.g. 2027"
                      min="2000"
                      max="2100"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="signup-course">Major / Course of Study</label>
                  <input
                    id="signup-course"
                    type="text"
                    value={course}
                    onChange={(e) => setCourse(e.target.value)}
                    placeholder="e.g. Computer Science & AI"
                  />
                </div>

                {error && <div className="error-message">{error}</div>}

                <button
                  type="submit"
                  className="auth-button"
                  disabled={loading}
                >
                  {loading ? "Generating Account..." : "Create Account"}
                </button>
              </form>

              <p className="auth-footer">
                Already registered?{" "}
                <button
                  type="button"
                  className="auth-switch-button"
                  onClick={switchToLogin}
                >
                  Sign in instead
                </button>
              </p>
            </div>
          </section>

          {/* =====================================================
              LOGIN - BACK
          ===================================================== */}
          <section className="auth-card auth-flip-back">
            <div className="auth-header">
              <div className="auth-header-mark">
                <CompassIcon size={24} />
              </div>
              <h1>Welcome Back</h1>
              <p>Sign in to access your recommendations and roadmap.</p>
            </div>

            {/* Segmented Switcher */}
            <div className="auth-tab-switch">
              <button
                type="button"
                className={`auth-tab-pill ${!isLogin ? "active" : ""}`}
                onClick={switchToSignup}
              >
                Create Account
              </button>
              <button
                type="button"
                className={`auth-tab-pill ${isLogin ? "active" : ""}`}
                onClick={switchToLogin}
              >
                Sign In
              </button>
            </div>

            <div className="auth-form">
              <h2>Account Sign In</h2>
              <p className="auth-subtitle">
                Access your career intelligence dashboard.
              </p>

              <form onSubmit={handleLogin}>
                <div className="form-group">
                  <label htmlFor="login-email">Email Address</label>
                  <input
                    id="login-email"
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="name@example.com"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="login-password">Password</label>
                  <input
                    id="login-password"
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Your password"
                    required
                  />
                </div>

                {error && <div className="error-message">{error}</div>}

                <button
                  type="submit"
                  className="auth-button"
                  disabled={loading}
                >
                  {loading ? "Authenticating..." : "Sign In to Dashboard"}
                </button>
              </form>

              <p className="auth-footer">
                New to CareerAI?{" "}
                <button
                  type="button"
                  className="auth-switch-button"
                  onClick={switchToSignup}
                >
                  Create an account
                </button>
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

export default Auth;
