import { useNavigate } from "react-router-dom";
import {
  ArrowRightIcon,
  CheckIcon,
  CompassIcon,
  SparklesIcon,
  MailIcon,
  LaptopIcon,
} from "../components/Icons";

function Home() {
  const navigate = useNavigate();
  const isLoggedIn = Boolean(localStorage.getItem("token"));

  return (
    <div className="home-page">
      {/* NAVBAR */}
      <nav className="home-navbar">
        <div className="home-brand">
          <div className="home-brand-mark">
            <CompassIcon size={20} />
          </div>
          <div className="home-brand-title">
            <span>CareerAI</span>
            <small>Intelligence Platform</small>
          </div>
        </div>

        <div className="home-nav-buttons">
          <button
            className="home-nav-link"
            onClick={() =>
              document.getElementById("about")?.scrollIntoView({
                behavior: "smooth",
              })
            }
          >
            About
          </button>

          <button
            className="home-nav-link"
            onClick={() =>
              document.getElementById("features")?.scrollIntoView({
                behavior: "smooth",
              })
            }
          >
            Methodology
          </button>

          <button
            className="home-nav-link"
            onClick={() =>
              document.getElementById("contact")?.scrollIntoView({
                behavior: "smooth",
              })
            }
          >
            Contact
          </button>

          {isLoggedIn ? (
            <button
              className="home-signup-button"
              onClick={() => navigate("/dashboard")}
            >
              Go to Dashboard
            </button>
          ) : (
            <>
              <button
                className="home-login-button"
                onClick={() => navigate("/login")}
              >
                Sign In
              </button>

              <button
                className="home-signup-button"
                onClick={() => navigate("/signup")}
              >
                Get Started
              </button>
            </>
          )}
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="home-hero">
        <div className="home-hero-content">
          <div className="home-hero-pill">
            <SparklesIcon size={14} />
            <span>AI-POWERED CAREER MAPPING</span>
          </div>

          <h1>
            Discover the career path designed for your{" "}
            <span className="hero-gradient-text">exact cognitive strengths.</span>
          </h1>

          <p className="home-description">
            Step beyond generic aptitude quizzes. Take our 68-question assessment
            or upload your resume, and our machine-learning model maps your skills,
            abilities, and interests against O*NET occupational profiles to uncover
            high-alignment careers with personalized AI roadmaps.
          </p>

          <div className="home-hero-buttons">
            {isLoggedIn ? (
              <button
                className="home-primary-button"
                onClick={() => navigate("/dashboard")}
              >
                <span>Go to Dashboard</span>
                <ArrowRightIcon size={16} />
              </button>
            ) : (
              <>
                <button
                  className="home-primary-button"
                  onClick={() => navigate("/signup")}
                >
                  <span>Start Free Assessment</span>
                  <ArrowRightIcon size={16} />
                </button>

                <button
                  className="home-secondary-button"
                  onClick={() => navigate("/login")}
                >
                  Existing Member Log In
                </button>
              </>
            )}
          </div>

          <div className="home-hero-stats">
            <div className="hero-stat-item">
              <strong>68</strong>
              <span>Analytical Dimensions</span>
            </div>
            <div className="hero-stat-divider" />
            <div className="hero-stat-item">
              <strong>1,016</strong>
              <span>O*NET Career Profiles</span>
            </div>
            <div className="hero-stat-divider" />
            <div className="hero-stat-item">
              <strong>Top 5</strong>
              <span>Ranked Career Matches</span>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="home-section">
        <div className="home-section-header">
          <span className="home-label">HOW IT WORKS</span>
          <h2>A Rigorous, Three-Stage Evaluation</h2>
          <p>
            From profile gathering to similarity matching and generative growth plans.
          </p>
        </div>

        <div className="home-steps">
          <div className="home-step-card">
            <div className="home-step-number">01</div>
            <h3>Assessment or Resume</h3>
            <p>
              Answer a calibrated 68-question assessment covering skills,
              abilities, and interests, or upload a PDF resume and let AI build
              your profile automatically.
            </p>
          </div>

          <div className="home-step-card">
            <div className="home-step-number">02</div>
            <h3>Vector Proximity Matching</h3>
            <p>
              Your 68-dimension profile is standardized and compared against
              1,016 O*NET occupations using cosine similarity.
            </p>
          </div>

          <div className="home-step-card">
            <div className="home-step-number">03</div>
            <h3>AI Roadmap Generation</h3>
            <p>
              Receive your top 5 careers with match percentages, AI explanations,
              skills to improve, and a step-by-step learning roadmap.
            </p>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="home-features-section">
        <div className="home-section-header">
          <span className="home-label">WHAT YOU RECEIVE</span>
          <h2>Everything You Need to Navigate Your Future</h2>
        </div>

        <div className="home-features">
          <div className="home-feature-card">
            <div className="home-feature-icon">
              <CheckIcon size={18} />
            </div>
            <div>
              <h4>Ranked Career Recommendations</h4>
              <p>Top 5 matches with similarity-based compatibility percentages.</p>
            </div>
          </div>

          <div className="home-feature-card">
            <div className="home-feature-icon">
              <CheckIcon size={18} />
            </div>
            <div>
              <h4>AI Resume Matcher & ATS Analyzer</h4>
              <p>Upload a PDF resume to extract skills, get an ATS readiness score, and receive improvement tips.</p>
            </div>
          </div>

          <div className="home-feature-card">
            <div className="home-feature-icon">
              <CheckIcon size={18} />
            </div>
            <div>
              <h4>Explore Careers Directory</h4>
              <p>Browse and search 1,016 O*NET careers, filter by industry and education, and view detailed profiles.</p>
            </div>
          </div>

          <div className="home-feature-card">
            <div className="home-feature-icon">
              <CheckIcon size={18} />
            </div>
            <div>
              <h4>Qualitative AI Rationales</h4>
              <p>Transparent explanations detailing why each profession fits your strengths.</p>
            </div>
          </div>

          <div className="home-feature-card">
            <div className="home-feature-icon">
              <CheckIcon size={18} />
            </div>
            <div>
              <h4>Targeted Skill Gap Analysis</h4>
              <p>Identifies the exact competencies to develop before entering the job market.</p>
            </div>
          </div>

          <div className="home-feature-card">
            <div className="home-feature-icon">
              <CheckIcon size={18} />
            </div>
            <div>
              <h4>Adaptive Learning Roadmaps</h4>
              <p>Step-by-step guidance from foundational courses to specialized certifications.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT US */}
      <section id="about" className="home-about-section">
        <div className="home-section-header">
          <span className="home-label">OUR MISSION</span>
          <h2>Empowering Students with Clarity and Certainty</h2>
        </div>

        <div className="home-about-content">
          <p>
            Choosing a career path is often clouded by outdated advice, family
            pressures, and fragmented information. The AI Career Recommendation
            System was built to democratize high-fidelity vocational guidance
            using machine learning on the O*NET occupational database and LLM reasoning.
          </p>
          <p>
            By evaluating holistic traits rather than isolated test scores, and by
            letting students start from either an assessment or their own resume,
            we provide a clear, objective compass for their educational and
            professional investments.
          </p>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="home-contact-section">
        <div className="home-section-header">
          <span className="home-label">GET IN TOUCH</span>
          <h2>Direct Inquiries & Project Collaboration</h2>
          <p>Questions about the underlying models or university partnerships? Reach out.</p>
        </div>

        <div className="home-contact-card">
          <div className="home-contact-item">
            <div className="contact-icon-circle">
              <MailIcon size={20} />
            </div>
            <div>
              <strong>Email</strong>
              <p>udit@example.com</p>
            </div>
          </div>

          <div className="home-contact-item">
            <div className="contact-icon-circle">
              <LaptopIcon size={20} />
            </div>
            <div>
              <strong>Platform</strong>
              <p>AI Career Recommendation System (v2.0)</p>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="home-cta">
        <div className="home-cta-inner">
          <h2>Ready to discover where your strengths lead?</h2>
          <p>Join students who have found clarity and purpose through algorithmic career mapping.</p>
          <button
            className="home-primary-button"
            onClick={() => navigate("/signup")}
          >
            <span>Begin Assessment Now</span>
            <ArrowRightIcon size={16} />
          </button>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="home-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <div className="footer-mark">
              <CompassIcon size={16} />
            </div>
            <strong>CareerAI Platform</strong>
          </div>
          <p>© {new Date().getFullYear()} CareerAI Recommendation System. High-fidelity guidance.</p>
        </div>
      </footer>
    </div>
  );
}

export default Home;