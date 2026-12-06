import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import {
  HistoryIcon,
  CheckIcon,
  BookOpenIcon,
  SparklesIcon,
  StarIcon,
  ArrowRightIcon,
  ArrowLeftIcon,
  ChevronRightIcon,
  ChevronDownIcon,
  TargetIcon,
} from "../components/Icons";
import { API_BASE_URL } from "../pages/config";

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
  career: string;
  occupation_code: string;
  similarity_score: number;
  description: string;
  ai_explanation?: AIExplanation;
}

interface AssessmentHistory {
  assessment_id: number;
  recommendations: Recommendation[];
}

interface ResumeHistoryItem {
  id: number;
  filename?: string;
  candidate_name?: string;
  summary?: string;
  ats_score?: number;
  skills_detected: string[];
  education?: string;
  experience_level?: string;
  improvement_tips: string[];
  recommendations: Recommendation[];
  created_at?: string;
}

interface HistoryResponse {
  user_id: number;
  total_assessments: number;
  total_recommendations: number;
  history: AssessmentHistory[];
  resume_history?: ResumeHistoryItem[];
}

function History() {
  const navigate = useNavigate();

  const [history, setHistory] = useState<AssessmentHistory[]>([]);
  const [resumeHistory, setResumeHistory] = useState<ResumeHistoryItem[]>([]);
  const [activeTab, setActiveTab] = useState<"assessments" | "resumes">("assessments");
  const [totalAssessments, setTotalAssessments] = useState(0);
  const [totalRecommendations, setTotalRecommendations] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [expandedCareer, setExpandedCareer] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    const fetchHistory = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_BASE_URL}/history`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          if (response.status === 401) {
            localStorage.removeItem("token");
            navigate("/login");
            return;
          }

          throw new Error("Failed to load assessment history.");
        }

        const data: HistoryResponse = await response.json();

        setHistory(Array.isArray(data.history) ? data.history : []);
        setResumeHistory(Array.isArray(data.resume_history) ? data.resume_history : []);
        setTotalAssessments(Number(data.total_assessments) || 0);
        setTotalRecommendations(Number(data.total_recommendations) || 0);
      } catch (err) {
        console.error("History fetch error:", err);
        setError(
          err instanceof Error
            ? err.message
            : "An unexpected error occurred while loading your history."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [navigate]);

  const toggleCareerDetails = (
    assessmentId: number,
    occupationCode: string
  ) => {
    const careerKey = `${assessmentId}-${occupationCode}`;
    setExpandedCareer(expandedCareer === careerKey ? null : careerKey);
  };

  if (loading) {
    return (
      <div className="dashboard-layout">
        <Sidebar />
        <div className="dashboard-main">
          <Topbar />
          <main className="history-page">
            <div className="history-loading">
              <div className="loading-spinner" />
              <h2>Retrieving historical assessments...</h2>
              <p>Fetching previously generated recommendations and roadmap data.</p>
            </div>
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

        <main className="history-page">
          {/* HEADER */}
          <section className="history-hero">
            <div>
              <div className="welcome-badge">
                <span className="welcome-badge-dot" />
                <span>LONGITUDINAL RECORDS</span>
              </div>
              <h1>Assessment History</h1>
              <p>
                Review past diagnostic evaluations, track compatibility trajectory,
                and re-examine detailed learning roadmaps.
              </p>
            </div>

            <div className="history-hero-icon">
              <HistoryIcon size={28} />
            </div>
          </section>

          {/* ERROR */}
          {error && (
            <div className="history-error">
              <div>
                <strong>Unable to retrieve records</strong>
                <p>{error}</p>
              </div>

              <button type="button" onClick={() => window.location.reload()}>
                Try Again
              </button>
            </div>
          )}

          {/* SUMMARY */}
          {!error && (
            <section className="history-summary">
              <div className="history-stat-card">
                <div className="stat-icon-wrapper stat-icon-blue">
                  <CheckIcon size={20} />
                </div>
                <div>
                  <span>Total Assessments</span>
                  <strong>{totalAssessments}</strong>
                </div>
              </div>

              <div className="history-stat-card">
                <div className="stat-icon-wrapper stat-icon-amber">
                  <StarIcon size={20} />
                </div>
                <div>
                  <span>Recommendations Generated</span>
                  <strong>{totalRecommendations}</strong>
                </div>
              </div>

              <div className="history-stat-card">
                <div className="stat-icon-wrapper stat-icon-indigo">
                  <TargetIcon size={20} />
                </div>
                <div>
                  <span>Careers Per Assessment</span>
                  <strong>5</strong>
                </div>
              </div>
            </section>
          )}

          {/* TAB SWITCHER */}
          {!error && (
            <div style={{ display: "flex", gap: "10px", marginBottom: "22px", flexWrap: "wrap" }}>
              <button
                type="button"
                className={activeTab === "assessments" ? "dashboard-primary-button" : "dashboard-secondary-button"}
                onClick={() => setActiveTab("assessments")}
              >
                <span>Assessments ({totalAssessments})</span>
              </button>
              <button
                type="button"
                className={activeTab === "resumes" ? "dashboard-primary-button" : "dashboard-secondary-button"}
                onClick={() => setActiveTab("resumes")}
              >
                <span>Resume Analyses ({resumeHistory.length})</span>
              </button>
            </div>
          )}

          {/* RESUME HISTORY TAB */}
          {!error && activeTab === "resumes" && (
            resumeHistory.length === 0 ? (
              <section className="history-empty">
                <div className="empty-icon-circle">
                  <BookOpenIcon size={32} />
                </div>
                <h2>No resume analyses saved yet</h2>
                <p>
                  Upload your PDF resume to get an ATS readiness score and save your top career matches here.
                </p>
                <button
                  type="button"
                  className="dashboard-primary-button"
                  onClick={() => navigate("/resume")}
                >
                  <span>Analyze Resume</span>
                  <ArrowRightIcon size={16} />
                </button>
              </section>
            ) : (
              <div className="history-list">
                {resumeHistory.map((item, idx) => (
                  <section className="history-assessment-card" key={item.id}>
                    <div className="history-assessment-header">
                      <div>
                        <span className="panel-kicker">RESUME ANALYSIS</span>
                        <h2 className="history-assessment-number">
                          {item.filename || `Resume Upload ${idx + 1}`}
                        </h2>
                        <p>
                          {item.candidate_name || "Candidate"}
                          {item.created_at ? ` • ${new Date(item.created_at).toLocaleDateString()}` : ""}
                        </p>
                      </div>
                      <span className="history-rank-badge gold-rank">
                        ATS {item.ats_score ?? 0}/100
                      </span>
                    </div>

                    {item.summary && (
                      <p style={{ marginBottom: "14px", color: "var(--ink-600)" }}>{item.summary}</p>
                    )}

                    {item.skills_detected.length > 0 && (
                      <div className="skills-tags-wrap" style={{ marginBottom: "16px" }}>
                        {item.skills_detected.map((skill, sIdx) => (
                          <span key={sIdx} className="detected-skill-tag">
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="history-career-list">
                      {item.recommendations.map((rec, rIdx) => (
                        <div className="history-career-card" key={rec.occupation_code}>
                          <div className="history-career-header">
                            <div className="history-career-title">
                              <span className={`history-rank-badge ${rIdx === 0 ? "gold-rank" : ""}`}>
                                Rank {rIdx + 1}
                              </span>
                              <h3>{rec.career}</h3>
                            </div>
                            <div className="history-score-badge">
                              <strong>{(rec.similarity_score * 100).toFixed(0)}%</strong>
                              <span>Match</span>
                            </div>
                          </div>
                          <p className="history-career-description">{rec.description}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            )
          )}

          {/* EMPTY */}
          {!error && activeTab === "assessments" && history.length === 0 && (
            <section className="history-empty">
              <div className="empty-icon-circle">
                <HistoryIcon size={32} />
              </div>
              <h2>No assessment records found</h2>
              <p>
                Complete your first career assessment to build your personalized
                compatibility log.
              </p>
              <button
                type="button"
                className="dashboard-primary-button"
                onClick={() => navigate("/assessment")}
              >
                <span>Take Initial Assessment</span>
                <ArrowRightIcon size={16} />
              </button>
            </section>
          )}

          {/* HISTORY LIST */}
          {!error && activeTab === "assessments" && history.length > 0 && (
            <div className="history-list">
              {history.map((assessment, index) => {
                const displayNumber = index + 1;

                return (
                  <section
                    className="history-assessment-card"
                    key={assessment.assessment_id}
                  >
                    {/* ASSESSMENT HEADER */}
                    <div className="history-assessment-header">
                      <div>
                        <span className="panel-kicker">HISTORICAL SNAPSHOT</span>
                        <h2 className="history-assessment-number">
                          Assessment Session {displayNumber}
                        </h2>
                        <p>
                          {assessment.recommendations.length} curated career alignments
                        </p>
                      </div>
                    </div>

                    {/* RECOMMENDATIONS */}
                    <div className="history-recommendations">
                      {assessment.recommendations.map(
                        (recommendation, recommendationIndex) => {
                          const rank = recommendationIndex + 1;
                          const rawPercentage =
                            Number(recommendation.similarity_score) * 100;
                          const matchPercentage = isNaN(rawPercentage)
                            ? 0
                            : Math.min(100, Math.max(0, rawPercentage));

                          const isExpanded =
                            expandedCareer ===
                            `${assessment.assessment_id}-${recommendation.occupation_code}`;

                          const hasAI = Boolean(recommendation.ai_explanation);
                          const whySuitable =
                            recommendation.ai_explanation?.why_suitable || [];
                          const importantSkills =
                            recommendation.ai_explanation?.important_skills || [];
                          const skillsToImprove =
                            recommendation.ai_explanation?.skills_to_improve || [];
                          const learningRoadmap =
                            recommendation.ai_explanation?.learning_roadmap || [];

                          return (
                            <article
                              className={`history-recommendation ${
                                rank === 1 ? "history-top-recommendation" : ""
                              }`}
                              key={
                                recommendation.occupation_code ||
                                recommendationIndex
                              }
                            >
                              <div className="history-recommendation-header">
                                <div className="history-career-info">
                                  <span
                                    className={`history-rank-badge ${
                                      rank === 1 ? "gold-rank" : ""
                                    }`}
                                  >
                                    {rank === 1 ? (
                                      <StarIcon size={12} fill="currentColor" />
                                    ) : null}
                                    Rank {rank}
                                  </span>
                                  <h3>{recommendation.career}</h3>
                                </div>

                                <div className="history-match-score">
                                  <strong>{matchPercentage.toFixed(0)}%</strong>
                                  <span>Match</span>
                                </div>
                              </div>

                              <div className="history-career-description">
                                <p>{recommendation.description}</p>
                              </div>

                              <div className="history-match-bar">
                                <div
                                  className="history-match-fill"
                                  style={{
                                    width: `${matchPercentage}%`,
                                  }}
                                />
                              </div>

                              <button
                                type="button"
                                className="history-view-detail-button"
                                onClick={() =>
                                  toggleCareerDetails(
                                    assessment.assessment_id,
                                    recommendation.occupation_code
                                  )
                                }
                              >
                                <span>
                                  {isExpanded
                                    ? "Hide Detailed Breakdown"
                                    : "View Detailed Breakdown"}
                                </span>
                                {isExpanded ? (
                                  <ChevronDownIcon size={15} style={{ transform: "rotate(180deg)" }} />
                                ) : (
                                  <ChevronRightIcon size={15} />
                                )}
                              </button>

                              {/* DETAILS */}
                              {isExpanded && (
                                <div className="history-detail-content">
                                  {hasAI ? (
                                    <>
                                      {whySuitable.length > 0 && (
                                        <div className="history-ai-section">
                                          <div className="history-ai-heading">
                                            <div className="ai-spark-box">
                                              <SparklesIcon size={16} />
                                            </div>
                                            <div>
                                              <h3>Why this career suits you</h3>
                                              <p>Model rationale generated for this assessment.</p>
                                            </div>
                                          </div>

                                          <div className="history-reason-list">
                                            {whySuitable.map(
                                              (reason, reasonIndex) => (
                                                <div
                                                  className="history-reason-item"
                                                  key={reasonIndex}
                                                >
                                                  <div className="reason-check">
                                                    <CheckIcon size={14} />
                                                  </div>
                                                  <p>{reason}</p>
                                                </div>
                                              )
                                            )}
                                          </div>
                                        </div>
                                      )}

                                      {(importantSkills.length > 0 ||
                                        skillsToImprove.length > 0) && (
                                        <div className="history-skills-grid">
                                          <div className="history-skill-section">
                                            <h3>Required Core Skills</h3>
                                            {importantSkills.length > 0 ? (
                                              <div className="history-skill-tags">
                                                {importantSkills.map(
                                                  (skill, skillIndex) => (
                                                    <span
                                                      className="history-skill-tag"
                                                      key={skillIndex}
                                                    >
                                                      {skill}
                                                    </span>
                                                  )
                                                )}
                                              </div>
                                            ) : (
                                              <p className="history-no-data">
                                                Standard occupational qualifications.
                                              </p>
                                            )}
                                          </div>

                                          <div className="history-skill-section">
                                            <h3>Priority Areas to Improve</h3>
                                            {skillsToImprove.length > 0 ? (
                                              <div className="history-skill-tags">
                                                {skillsToImprove.map(
                                                  (skill, skillIndex) => (
                                                    <span
                                                      className="history-improve-tag"
                                                      key={skillIndex}
                                                    >
                                                      {skill}
                                                    </span>
                                                  )
                                                )}
                                              </div>
                                            ) : (
                                              <p className="history-no-data">
                                                No specific deficiencies flagged.
                                              </p>
                                            )}
                                          </div>
                                        </div>
                                      )}

                                      {learningRoadmap.length > 0 && (
                                        <div className="history-roadmap-section">
                                          <div className="history-roadmap-heading">
                                            <div className="roadmap-icon-box">
                                              <BookOpenIcon size={18} />
                                            </div>
                                            <div>
                                              <h3>Learning Roadmap Milestones</h3>
                                              <p>Chronological career preparation path.</p>
                                            </div>
                                          </div>

                                          <div className="history-roadmap">
                                            {learningRoadmap.map(
                                              (step, stepIndex) => (
                                                <div
                                                  className="history-roadmap-step"
                                                  key={step.step || stepIndex}
                                                >
                                                  <div className="history-roadmap-number">
                                                    {step.step || stepIndex + 1}
                                                  </div>
                                                  <div className="history-roadmap-content">
                                                    <h4>{step.title}</h4>
                                                    <p>{step.description}</p>
                                                  </div>
                                                </div>
                                              )
                                            )}
                                          </div>
                                        </div>
                                      )}
                                    </>
                                  ) : (
                                    <div className="history-ai-unavailable">
                                      <div>
                                        <strong>AI rationale archive unavailable</strong>
                                        <p>
                                          This assessment record was generated prior to
                                          AI explanation persistence.
                                        </p>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )}
                            </article>
                          );
                        }
                      )}
                    </div>
                  </section>
                );
              })}
            </div>
          )}

          {/* ACTIONS */}
          {!error && history.length > 0 && (
            <div className="history-actions">
              <button
                type="button"
                className="dashboard-secondary-button"
                onClick={() => navigate("/dashboard")}
              >
                <ArrowLeftIcon size={16} />
                <span>Return to Dashboard</span>
              </button>

              <button
                type="button"
                className="dashboard-primary-button"
                onClick={() => navigate("/assessment")}
              >
                <span>Take New Assessment</span>
                <ArrowRightIcon size={16} />
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default History;
