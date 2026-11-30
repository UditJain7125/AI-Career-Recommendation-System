import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import {
  CompassIcon,
  AssessmentIcon,
  BookOpenIcon,
  ArrowRightIcon,
} from "../components/Icons";

function RecommendationMethod() {
  const navigate = useNavigate();

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <div className="dashboard-main">
        <Topbar />

        <main className="dashboard-content">
          <section className="welcome-section" style={{ marginBottom: "28px" }}>
            <div className="welcome-text-content">
              <div className="welcome-badge">
                <span className="welcome-badge-dot" />
                <span>CAREER DISCOVERY ENGINE</span>
              </div>
              <h1>Find Your Ideal Career Pathway</h1>
              <p>
                Choose how you want to discover careers tailored to your skills,
                academic potential, and professional aspirations.
              </p>
            </div>
          </section>

          <div className="method-grid">
            {/* Career Assessment */}
            <div className="method-card">
              <div className="panel-icon-circle" style={{ marginBottom: "16px" }}>
                <AssessmentIcon size={24} />
              </div>
              <h2>Career Assessment</h2>
              <p>
                Answer 68 targeted diagnostic questions about your skills,
                abilities, and interests to receive algorithmically ranked career recommendations.
              </p>
              <button
                onClick={() => navigate("/assessment")}
                className="dashboard-primary-button"
                style={{ width: "100%", justifyContent: "center" }}
              >
                <span>Start Assessment</span>
                <ArrowRightIcon size={16} />
              </button>
            </div>

            {/* Explore Careers */}
            <div className="method-card">
              <div className="panel-icon-circle" style={{ marginBottom: "16px" }}>
                <CompassIcon size={24} />
              </div>
              <h2>Explore Careers</h2>
              <p>
                Explore 1,000+ career pathways, core required skill competencies,
                and educational benchmarks directly from the database.
              </p>
              <button
                onClick={() => navigate("/careers")}
                className="dashboard-primary-button"
                style={{ width: "100%", justifyContent: "center" }}
              >
                <span>Browse Directory</span>
                <ArrowRightIcon size={16} />
              </button>
            </div>

            {/* Resume Upload */}
            <div className="method-card">
              <div className="panel-icon-circle" style={{ marginBottom: "16px" }}>
                <BookOpenIcon size={24} />
              </div>
              <h2>Upload Resume</h2>
              <p>
                Upload your PDF resume to extract skills, calculate your ATS
                readiness score, and predict high-compatibility roles instantly.
              </p>
              <button
                onClick={() => navigate("/resume")}
                className="dashboard-primary-button"
                style={{ width: "100%", justifyContent: "center" }}
              >
                <span>Upload Resume</span>
                <ArrowRightIcon size={16} />
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default RecommendationMethod;