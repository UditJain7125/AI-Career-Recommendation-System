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
            Step beyond generic aptitude quizzes. Our machine-learning model
            maps your individual interests and skill competencies against occupational
            standards to uncover high-alignment careers with personalized AI roadmaps.
          </p>

          <div className="home-hero-buttons">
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
          </div>

          <div className="home-hero-stats">
            <div className="hero-stat-item">
              <strong>68</strong>
              <span>Analytical Dimensions</span>
            </div>
            <div className="hero-stat-divider" />
            <div className="hero-stat-item">
              <strong>1,000+</strong>
              <span>Occupational Benchmarks</span>
            </div>
            <div className="hero-stat-divider" />
            <div className="hero-stat-item">
              <strong>94%</strong>
              <span>Recommendation Alignment</span>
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
            From cognitive response gathering to similarity clustering and generative growth plans.
          </p>
        </div>

        <div className="home-steps">
          <div className="home-step-card">
            <div className="home-step-number">01</div>
            <h3>Structured Assessment</h3>
            <p>
              Complete a calibrated 68-dimension questionnaire gauging technical,
              creative, interpersonal, and analytical inclinations.
            </p>
          </div>

          <div className="home-step-card">
            <div className="home-step-number">02</div>
            <h3>Vector Proximity Matching</h3>
            <p>
              Your multi-dimensional profile is scored against vetted industry
              roles using cosine similarity and machine-learning clustering.
            </p>
          </div>

          <div className="home-step-card">
            <div className="home-step-number">03</div>
            <h3>AI Roadmap Generation</h3>
            <p>
              Receive your top 5 careers, compatibility breakdowns, critical skills
              to master, and actionable milestone roadmaps.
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
              <p>Top matches with compatibility percentages based on empirical models.</p>
            </div>
          </div>

          <div className="home-feature-card">
            <div className="home-feature-icon">
              <CheckIcon size={18} />
            </div>
            <div>
              <h4>Qualitative AI Rationales</h4>
              <p>Transparent explanations detailing why each profession fits your personality.</p>
            </div>
          </div>

          <div className="home-feature-card">
            <div className="home-feature-icon">
              <CheckIcon size={18} />
            </div>
            <div>
              <h4>Targeted Skill Gap Analysis</h4>
              <p>Identifies exact competencies to develop before entering the labor market.</p>
            </div>
          </div>

          <div className="home-feature-card">
            <div className="home-feature-icon">
              <CheckIcon size={18} />
            </div>
            <div>
              <h4>Adaptive Learning Milestones</h4>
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
            using modern machine learning algorithms and LLM reasoning.
          </p>
          <p>
            By evaluating holistic traits rather than isolated test scores, we
            provide students with a clear, objective compass for their educational
            and professional investments.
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
