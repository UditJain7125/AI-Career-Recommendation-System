import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import UserAvatar from "../components/UserAvatar";
import {
  CheckIcon,
  StarIcon,
  TargetIcon,
  ArrowRightIcon,
  SparklesIcon,
  BookOpenIcon,
  CompassIcon,
} from "../components/Icons";
import { API_BASE_URL } from "../pages/config";

interface Profile {
  id: number;
  name: string;
  email: string;
  education?: string;
  course?: string;
  graduation_year?: number;
  profile_image?: string | null;
}

interface Recommendation {
  career: string;
  occupation_code: string;
  similarity_score: number;
  description: string;
}

interface AssessmentHistory {
  assessment_id: number;
  recommendations: Recommendation[];
}

interface HistoryResponse {
  user_id: number;
  total_assessments: number;
  total_recommendations?: number;
  history: AssessmentHistory[];
}

function Dashboard() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [history, setHistory] = useState<HistoryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    const fetchDashboardData = async () => {
      try {
        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [profileResponse, historyResponse] = await Promise.all([
          axios.get(`${API_BASE_URL}/profile`, { headers }),
          axios.get(`${API_BASE_URL}/history`, { headers }),
        ]);

        setProfile(profileResponse.data);
        setHistory(historyResponse.data);
      } catch (err) {
        console.error("Dashboard error:", err);

        if (axios.isAxiosError(err)) {
          if (err.response?.status === 401) {
            localStorage.removeItem("token");
            navigate("/login");
            return;
          }

          setError(
            err.response?.data?.detail || "Unable to load dashboard."
          );
        } else {
          setError("Something went wrong while loading the dashboard.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [navigate]);

  if (loading) {
    return (
      <div className="dashboard-layout">
        <Sidebar />
        <div className="dashboard-main">
          <Topbar />
          <main className="dashboard-content">
            <div className="dashboard-loading">
              <div className="loading-spinner" />
              <h2>Loading dashboard...</h2>
              <p>Fetching your verified recommendations and profile metrics.</p>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-layout">
        <Sidebar />
        <div className="dashboard-main">
          <Topbar />
          <main className="dashboard-content">
            <div className="dashboard-error-card">
              <h2>Unable to load dashboard</h2>
              <p>{error}</p>
              <button
                className="dashboard-primary-button"
                onClick={() => window.location.reload()}
              >
                Try Again
              </button>
            </div>
          </main>
        </div>
      </div>
    );
  }

  const totalAssessments = history?.total_assessments ?? 0;

  const totalRecommendations =
    history?.total_recommendations ??
    history?.history.reduce(
      (total, assessment) => total + assessment.recommendations.length,
      0
    ) ??
    0;

  const latestAssessment = history?.history?.[0];
  const bestMatch = latestAssessment?.recommendations?.[0];

  const recentRecommendations =
    latestAssessment?.recommendations?.slice(0, 3) ?? [];

  const profileImageUrl = profile?.profile_image
    ? `${API_BASE_URL}/${profile.profile_image}`
    : null;

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <div className="dashboard-main">
        <Topbar />

        <main className="dashboard-content">
          {/* Welcome Banner */}
          <section className="welcome-section">
            <div className="welcome-text-content">
              <div className="welcome-badge">
                <span className="welcome-badge-dot" />
                <span>OVERVIEW & INSIGHTS</span>
              </div>

              <h1>
                Welcome back, {profile?.name ? profile.name.split(" ")[0] : "Explorer"}
              </h1>

              <p>
                Continue building your career roadmap. Explore algorithmically
                scored career matches curated to your cognitive strengths and
                professional aspirations.
              </p>
            </div>

            <button
              className="dashboard-primary-button"
              onClick={() => navigate("/recommendation-method")}
            >
              <span>Take Assessment</span>
              <ArrowRightIcon size={16} />
            </button>
          </section>

          {/* Statistics Grid */}
          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon-wrapper stat-icon-blue">
                <CheckIcon size={20} />
              </div>
              <div className="stat-details">
                <span className="stat-label">Total Assessments</span>
                <strong className="stat-value">{totalAssessments}</strong>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon-wrapper stat-icon-amber">
                <StarIcon size={20} />
              </div>
              <div className="stat-details">
                <span className="stat-label">Recommendations</span>
                <strong className="stat-value">{totalRecommendations}</strong>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon-wrapper stat-icon-indigo">
                <TargetIcon size={20} />
              </div>
              <div className="stat-details">
                <span className="stat-label">Top Compatibility</span>
                <strong className="stat-value">
                  {bestMatch
                    ? `${(bestMatch.similarity_score * 100).toFixed(0)}%`
                    : "--"}
                </strong>
              </div>
            </div>
          </section>

          {/* Main 2-Column Grid */}
          <div className="dashboard-columns">
            {/* Career Assessment Card */}
            <section className="dashboard-panel">
              <div className="panel-header">
                <div>
                  <span className="panel-kicker">ASSESSMENT ENGINE</span>
                  <h2>Career Readiness Assessment</h2>
                  <p>
                    Evaluate your skill competencies, work habits, and problem-solving
                    orientation across 68 core dimensions.
                  </p>
                </div>
                <div className="panel-icon-circle">
                  <CompassIcon size={22} />
                </div>
              </div>

              <div className="assessment-metrics-bar">
                <div className="metric-pill">
                  <span className="metric-value">68</span>
                  <span className="metric-label">Questions</span>
                </div>
                <div className="metric-pill">
                  <span className="metric-value">5</span>
                  <span className="metric-label">Top Matches</span>
                </div>
                <div className="metric-pill">
                  <span className="metric-value">
                    <SparklesIcon size={15} style={{ verticalAlign: "middle" }} />
                  </span>
                  <span className="metric-label">AI Insights</span>
                </div>
              </div>

              <button
                className="dashboard-primary-button"
                onClick={() => navigate("/recommendation-method")}
              >
                <span>Start Assessment</span>
                <ArrowRightIcon size={16} />
              </button>
            </section>

            {/* Profile Overview Card */}
            <section className="dashboard-panel">
              <div className="panel-header">
                <div>
                  <span className="panel-kicker">VERIFIED IDENTITY</span>
                  <h2>Student Profile</h2>
                  <p>Your academic background and credentials.</p>
                </div>

                <div className="profile-panel-avatar">
                  <UserAvatar
                    name={profile?.name || "User"}
                    src={profileImageUrl}
                    size="lg"
                  />
                </div>
              </div>

              <div className="profile-details-grid">
                <div className="profile-field">
                  <span className="profile-field-label">Full Name</span>
                  <strong className="profile-field-value">{profile?.name || "--"}</strong>
                </div>

                <div className="profile-field">
                  <span className="profile-field-label">Email Address</span>
                  <strong className="profile-field-value">{profile?.email || "--"}</strong>
                </div>

                <div className="profile-field">
                  <span className="profile-field-label">Education</span>
                  <strong className="profile-field-value">{profile?.education || "--"}</strong>
                </div>

                <div className="profile-field">
                  <span className="profile-field-label">Course / Major</span>
                  <strong className="profile-field-value">{profile?.course || "--"}</strong>
                </div>
              </div>

              <button
                className="dashboard-secondary-button"
                onClick={() => navigate("/profile")}
              >
                <span>Manage Profile Settings</span>
                <ArrowRightIcon size={14} />
              </button>
            </section>
          </div>

          {/* Recent Recommendations */}
          <section className="recent-section">
            <div className="section-title">
              <div>
                <span className="panel-kicker">LATEST ANALYSIS</span>
                <h2>Recent Recommendations</h2>
                <p>The highest matching career trajectories from your last session.</p>
              </div>

              {recentRecommendations.length > 0 && (
                <button
                  className="dashboard-secondary-button"
                  onClick={() => navigate("/history")}
                >
                  <span>View Full History</span>
                  <ArrowRightIcon size={14} />
                </button>
              )}
            </div>

            {recentRecommendations.length === 0 ? (
              <div className="empty-recommendation">
                <div className="empty-icon-circle">
                  <BookOpenIcon size={28} />
                </div>
                <h3>No recommendations recorded yet</h3>
                <p>
                  Complete your first structured assessment to unlock custom
                  career projections and step-by-step roadmaps.
                </p>
                <button
                  className="dashboard-primary-button"
                  onClick={() => navigate("/recommendation-method")}
                >
                  <span>Begin Initial Assessment</span>
                  <ArrowRightIcon size={16} />
                </button>
              </div>
            ) : (
              <div className="recent-recommendation-grid">
                {recentRecommendations.map((recommendation, index) => {
                  const percentage = recommendation.similarity_score * 100;

                  return (
                    <article
                      className="recent-recommendation-card"
                      key={recommendation.occupation_code}
                    >
                      <div className="recent-card-top">
                        <span className="recent-rank-badge">Rank 0{index + 1}</span>
                        <div className="recent-match-score">
                          <strong>{percentage.toFixed(0)}%</strong>
                          <span>match</span>
                        </div>
                      </div>

                      <h3 className="recent-career-title">{recommendation.career}</h3>

                      <div className="recent-match-bar">
                        <div
                          className="recent-match-bar-fill"
                          style={{
                            width: `${percentage}%`,
                          }}
                        />
                      </div>

                      <p className="recent-career-desc">
                        {recommendation.description}
                      </p>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

export default Dashboard;