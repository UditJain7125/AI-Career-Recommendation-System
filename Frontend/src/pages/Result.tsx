import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import {
  TargetIcon,
  SparklesIcon,
  CheckIcon,
  StarIcon,
  BookOpenIcon,
  ArrowRightIcon,
  ArrowLeftIcon,
  ChevronDownIcon,
  ChevronRightIcon,
} from "../components/Icons";

/* =========================================
   TYPES
========================================= */

interface LearningStep {
  step: number;
  title: string;
  description: string;
}

interface AIExplanation {
  career?: string;
  why_suitable?: string[];
  important_skills?: string[];
  skills_to_improve?: string[];
  learning_roadmap?: LearningStep[];
}

interface Recommendation {
  rank: number;
  career: string;
  occupation_code: string;
  description: string;
  similarity_score: number;
  ai_explanation?: AIExplanation;
}

interface RecommendationResult {
  assessment_id: number;
  recommendations: Recommendation[];
}

/* =========================================
   RESULT COMPONENT
========================================= */

function Result() {
  const navigate = useNavigate();

  const [result, setResult] = useState<RecommendationResult | null>(null);
  const [loading, setLoading] = useState(true);

  /* Career whose details are currently open */
  const [expandedCareer, setExpandedCareer] = useState<string | null>(null);

  /* =========================================
     LOAD RESULT FROM SESSION STORAGE
  ========================================= */

  useEffect(() => {
    const savedResult = sessionStorage.getItem("recommendationResult");

    if (!savedResult) {
      navigate("/dashboard");
      return;
    }

    try {
      const parsedResult = JSON.parse(savedResult);

      if (
        !parsedResult ||
        typeof parsedResult !== "object" ||
        !Array.isArray(parsedResult.recommendations)
      ) {
        throw new Error("Invalid recommendation result format.");
      }

      setResult(parsedResult);
    } catch (error) {
      console.error("Result parsing error:", error);
      sessionStorage.removeItem("recommendationResult");
      navigate("/dashboard");
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  /* =========================================
     LOADING
  ========================================= */

  if (loading || !result) {
    return (
      <div className="dashboard-layout">
        <Sidebar />
        <div className="dashboard-main">
          <Topbar />
          <main className="result-page">
            <div className="result-loading">
              <div className="loading-spinner" />
              <h2>Synthesizing your assessment outcomes...</h2>
              <p>Calculating vector alignments against O*NET occupational profiles.</p>
            </div>
          </main>
        </div>
      </div>
    );
  }

  /* =========================================
     EMPTY RESULT
  ========================================= */

  if (result.recommendations.length === 0) {
    return (
      <div className="dashboard-layout">
        <Sidebar />
        <div className="dashboard-main">
          <Topbar />
          <main className="result-page">
            <section className="result-empty">
              <div className="empty-icon-circle">
                <TargetIcon size={32} />
              </div>
              <h2>No career trajectories identified</h2>
              <p>
                We could not establish sufficient similarity indices from the provided responses.
              </p>
              <button
                className="dashboard-primary-button"
                onClick={() => navigate("/assessment")}
              >
                <span>Re-take Assessment</span>
                <ArrowRightIcon size={16} />
              </button>
            </section>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <div className="dashboard-main">
        <Topbar />

        <main className="result-page">
          {/* RESULT HERO */}
          <section className="result-hero">
            <div>
              <div className="welcome-badge">
                <span className="welcome-badge-dot" />
                <span>EVALUATION COMPLETE</span>
              </div>
              <h1>Your Career Trajectory Matches</h1>
              <p>
                Based on empirical distance metrics across your 68 assessment dimensions,
                here are the top occupational pathways ranked by statistical alignment.
              </p>
            </div>

            <div className="result-hero-icon">
              <TargetIcon size={28} />
            </div>
          </section>

          {/* METHODOLOGY CARD */}
          <section className="result-method-card">
            <div className="result-method-header">
              <div className="result-method-icon">
                <SparklesIcon size={18} />
              </div>
              <div>
                <p>ANALYTICAL FRAMEWORK</p>
                <h2>Vector Proximity & O*NET Benchmarking</h2>
              </div>
            </div>

            <p className="result-method-description">
              Your multidimensional vector was scored against verified career
              distributions using cosine similarity algorithms, augmented by LLM
              qualitative rationale generation.
            </p>

            <div className="result-method-stats">
              <div>
                <strong>68</strong>
                <span>Scored Dimensions</span>
              </div>
              <div>
                <strong>1,016</strong>
                <span>Reference Occupations</span>
              </div>
              <div>
                <strong>{result.recommendations.length}</strong>
                <span>Optimized Matches</span>
              </div>
            </div>
          </section>

          {/* RECOMMENDATIONS LIST */}
          <div className="results-list">
            {result.recommendations.map((recommendation, index) => {
              const rank = recommendation.rank || index + 1;
              const isTop = rank === 1;
              const matchPercentage = recommendation.similarity_score * 100;
              const isExpanded =
                expandedCareer === recommendation.occupation_code;

              const aiExplanation = recommendation.ai_explanation;
              const whySuitable = aiExplanation?.why_suitable || [];
              const importantSkills = aiExplanation?.important_skills || [];
              const skillsToImprove = aiExplanation?.skills_to_improve || [];
              const learningRoadmap = aiExplanation?.learning_roadmap || [];

              return (
                <article
                  className={`career-result-card ${isTop ? "top-career" : ""}`}
                  key={recommendation.occupation_code || index}
                >
                  {/* CARD HEADER */}
                  <div className="career-card-header">
                    <div className="career-title-area">
                      <div className={`career-rank ${isTop ? "gold-rank" : ""}`}>
                        {isTop ? <StarIcon size={16} /> : `0${rank}`}
                      </div>

                      <div>
                        <p className="career-label">
                          {isTop ? "PRIMARY COMPATIBILITY" : `MATCH RANK #0${rank}`}
                        </p>
                        <h2>{recommendation.career}</h2>
                      </div>
                    </div>

                    <div className="match-score">
                      <strong>{matchPercentage.toFixed(0)}%</strong>
                      <span>Match</span>
                    </div>
                  </div>

                  {/* MATCH BAR */}
                  <div className="match-progress">
                    <div
                      className="match-progress-fill"
                      style={{
                        width: `${matchPercentage}%`,
                      }}
                    />
                  </div>

                  {/* CAREER DESCRIPTION */}
                  <div className="career-description">
                    <h3>Role Profile & Scope</h3>
                    <p>
                      {recommendation.description ||
                        "No detailed profile available for this code."}
                    </p>
                  </div>

                  {/* VIEW DETAILS BUTTON */}
                  <button
                    type="button"
                    className="view-detail-button"
                    onClick={() => {
                      setExpandedCareer(
                        isExpanded ? null : recommendation.occupation_code
                      );
                    }}
                  >
                    <span>
                      {isExpanded ? "Collapse Analysis" : "Detailed Breakdown & Roadmap"}
                    </span>
                    {isExpanded ? (
                      <ChevronDownIcon size={16} style={{ transform: "rotate(180deg)" }} />
                    ) : (
                      <ChevronRightIcon size={16} />
                    )}
                  </button>

                  {/* EXPANDABLE AI CONTENT */}
                  {isExpanded && (
                    <div className="career-detail-content">
                      {/* WHY SUITABLE */}
                      <div className="ai-section">
                        <div className="ai-section-heading">
                          <div className="ai-spark-box">
                            <SparklesIcon size={16} />
                          </div>
                          <div>
                            <h3>Why this career suits you</h3>
                            <p>Algorithmic rationale mapped from your strongest dimensions.</p>
                          </div>
                        </div>

                        {whySuitable.length > 0 ? (
                          <div className="reason-list">
                            {whySuitable.map((reason, reasonIndex) => (
                              <div className="reason-item" key={reasonIndex}>
                                <div className="reason-check">
                                  <CheckIcon size={14} />
                                </div>
                                <p>{reason}</p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="ai-empty-message">
                            Detailed rationale currently synthesizing.
                          </div>
                        )}
                      </div>

                      {/* SKILLS SECTION */}
                      <div className="skills-grid">
                        <div className="skill-section">
                          <h3>Key Competencies Required</h3>
                          {importantSkills.length > 0 ? (
                            <div className="skill-tags">
                              {importantSkills.map((skill, skillIndex) => (
                                <span className="skill-tag" key={skillIndex}>
                                  {skill}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <p className="skills-empty">Standard industry qualifications apply.</p>
                          )}
                        </div>

                        <div className="skill-section">
                          <h3>Target Areas to Strengthen</h3>
                          {skillsToImprove.length > 0 ? (
                            <div className="skill-tags">
                              {skillsToImprove.map((skill, skillIndex) => (
                                <span className="skill-tag skill-tag-accent" key={skillIndex}>
                                  {skill}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <p className="skills-empty">Strong baseline across required skills.</p>
                          )}
                        </div>
                      </div>

                      {/* LEARNING ROADMAP */}
                      <div className="roadmap-section">
                        <div className="roadmap-heading">
                          <div className="roadmap-icon-box">
                            <BookOpenIcon size={18} />
                          </div>
                          <div>
                            <h3>Actionable Learning Roadmap</h3>
                            <p>Chronological milestones to bridge skill gaps and enter the field.</p>
                          </div>
                        </div>

                        {learningRoadmap.length > 0 ? (
                          <div className="roadmap">
                            {learningRoadmap.map((step, stepIndex) => (
                              <div
                                className="roadmap-step"
                                key={step.step || stepIndex}
                              >
                                <div className="roadmap-number">
                                  {step.step || stepIndex + 1}
                                </div>
                                <div className="roadmap-content">
                                  <h4>{step.title}</h4>
                                  <p>{step.description}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="ai-empty-message">
                            Standard accreditation pathways recommended.
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {/* BOTTOM ACTIONS */}
          <div className="result-actions-modern">
            <button
              type="button"
              className="dashboard-secondary-button"
              onClick={() => navigate("/dashboard")}
            >
              <ArrowLeftIcon size={16} />
              <span>Back to Dashboard</span>
            </button>

            <button
              type="button"
              className="dashboard-secondary-button"
              onClick={() => navigate("/history")}
            >
              <span>Past Assessments</span>
            </button>

            <button
              type="button"
              className="dashboard-primary-button"
              onClick={() => navigate("/assessment")}
            >
              <span>New Diagnostic</span>
              <ArrowRightIcon size={16} />
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Result;
