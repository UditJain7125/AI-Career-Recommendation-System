import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import {
  SparklesIcon,
  CheckIcon,
  StarIcon,
  BookOpenIcon,
  CloseIcon,
} from "../components/Icons";
import { API_BASE_URL } from "./config";

interface CareerRecommendation {
  occupation_code: string;
  career: string;
  description: string;
  similarity_score: number;
}

interface ResumeAnalysisResult {
  candidate_name: string;
  summary: string;
  ats_score: number;
  skills_detected: string[];
  education: string;
  experience_level: string;
  improvement_tips: string[];
  recommendations: CareerRecommendation[];
}

function Resume() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ResumeAnalysisResult | null>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      validateAndSetFile(droppedFile);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (selectedFile: File) => {
    setError("");
    if (!selectedFile.name.toLowerCase().endsWith(".pdf")) {
      setError("Please select a valid PDF file.");
      return;
    }
    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("File exceeds 10MB limit. Please upload a smaller PDF.");
      return;
    }
    setFile(selectedFile);
  };

  const handleAnalyze = async () => {
    if (!file) {
      setError("Please select a PDF resume to analyze.");
      return;
    }

    setUploading(true);
    setError("");

    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/resume/recommend`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setResult(response.data);
    } catch (err: any) {
      console.error("Resume analysis error:", err);
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }
      if (err.response?.data?.detail) {
        setError(err.response.data.detail);
      } else {
        setError(
          "Could not analyze resume. Ensure the backend server is running and try again."
        );
      }
    } finally {
      setUploading(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setResult(null);
    setError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <div className="dashboard-main">
        <Topbar />

        <main className="dashboard-content">
          {/* Header Banner */}
          <section className="resume-hero-section">
            <div className="welcome-badge">
              <span className="welcome-badge-dot" />
              <span>AI RESUME MATCHER & ATS ANALYZER</span>
            </div>
            <h1>Instant Career Alignment via Resume</h1>
            <p>
              Upload your PDF resume to extract skills, calculate an ATS readiness
              score, and map your profile directly against our 68-dimensional O*NET
              occupational model.
            </p>
          </section>

          {!result ? (
            /* Upload Screen */
            <div className="resume-upload-wrapper">
              <div
                className={`resume-dropzone ${isDragging ? "active-drag" : ""} ${
                  file ? "file-selected" : ""
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => !file && fileInputRef.current?.click()}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="application/pdf"
                  onChange={handleFileChange}
                  style={{ display: "none" }}
                />

                {!file ? (
                  <div className="dropzone-empty-content">
                    <div className="dropzone-icon-circle">
                      <BookOpenIcon size={36} />
                    </div>
                    <h3>Drag and drop your PDF resume here</h3>
                    <p>or click to browse documents from your computer</p>
                    <span className="dropzone-hint">
                      Maximum file size: 10MB • Standard PDF format
                    </span>
                  </div>
                ) : (
                  <div className="dropzone-file-preview">
                    <div className="file-icon-badge">PDF</div>
                    <div className="file-info-text">
                      <strong>{file.name}</strong>
                      <span>{(file.size / 1024).toFixed(1)} KB</span>
                    </div>
                    <button
                      type="button"
                      className="remove-file-button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleReset();
                      }}
                      aria-label="Remove selected file"
                    >
                      <CloseIcon size={16} />
                    </button>
                  </div>
                )}
              </div>

              {error && <div className="resume-error-pill">{error}</div>}

              {file && !uploading && (
                <div className="resume-actions-bar">
                  <button
                    className="dashboard-secondary-button"
                    onClick={handleReset}
                  >
                    Change File
                  </button>
                  <button
                    className="dashboard-primary-button"
                    onClick={handleAnalyze}
                  >
                    <SparklesIcon size={16} />
                    <span>Analyze & Match Careers</span>
                  </button>
                </div>
              )}

              {uploading && (
                <div className="resume-loading-state">
                  <div className="loading-spinner" />
                  <h3>Parsing Resume & Evaluating Dimensions...</h3>
                  <p>
                    Extracting skills, evaluating ATS score, and predicting best-fit
                    career pathways with Groq & Machine Learning.
                  </p>
                </div>
              )}
            </div>
          ) : (
            /* Results Screen */
            <div className="resume-results-container">
              {/* Top Overview Cards */}
              <div className="resume-metrics-grid">
                {/* Candidate Info Card */}
                <div className="resume-metric-card">
                  <div className="metric-header">
                    <span className="panel-kicker">CANDIDATE PROFILE</span>
                    <h3>{result.candidate_name}</h3>
                  </div>
                  <p className="resume-summary-text">{result.summary}</p>
                  <div className="resume-candidate-meta">
                    <span className="meta-tag">🎓 {result.education}</span>
                    <span className="meta-tag">💼 {result.experience_level}</span>
                  </div>
                </div>

                {/* ATS Score Card */}
                <div className="resume-metric-card ats-score-card">
                  <span className="panel-kicker">ATS READINESS SCORE</span>
                  <div className="ats-circle-wrapper">
                    <div
                      className={`ats-score-display ${
                        result.ats_score >= 80
                          ? "score-high"
                          : result.ats_score >= 60
                          ? "score-mid"
                          : "score-low"
                      }`}
                    >
                      <strong>{result.ats_score}</strong>
                      <span>/ 100</span>
                    </div>
                  </div>
                  <p className="ats-score-label">
                    {result.ats_score >= 80
                      ? "High match density & strong impact terminology"
                      : "Moderate keywords detected; see recommendations below"}
                  </p>
                </div>
              </div>

              {/* Skills Extracted */}
              <div className="resume-panel">
                <span className="panel-kicker">EXTRACTED PROFILE ATTRIBUTES</span>
                <h2>Detected Skills & Competencies</h2>
                <div className="skills-tags-wrap">
                  {result.skills_detected.map((skill, idx) => (
                    <span key={idx} className="detected-skill-tag">
                      <CheckIcon size={13} style={{ marginRight: 4 }} />
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* AI Recommendations */}
              <div className="resume-recommendations-section">
                <div className="section-title">
                  <div>
                    <span className="panel-kicker">STATISTICAL ALIGNMENT</span>
                    <h2>Top Career Matches from Your Resume</h2>
                    <p>
                      Generated via our cosine similarity model using your extracted
                      qualifications.
                    </p>
                  </div>
                </div>

                <div className="results-list">
                  {result.recommendations.map((rec, index) => {
                    const isTop = index === 0;
                    const percentage = (rec.similarity_score * 100).toFixed(0);

                    return (
                      <article
                        key={rec.occupation_code}
                        className={`career-result-card ${
                          isTop ? "top-career" : ""
                        }`}
                      >
                        <div className="career-card-header">
                          <div className="career-title-area">
                            <div
                              className={`career-rank ${
                                isTop ? "gold-rank" : ""
                              }`}
                            >
                              {isTop ? <StarIcon size={16} /> : `0${index + 1}`}
                            </div>
                            <div>
                              <p className="career-label">
                                {isTop
                                  ? "PRIMARY COMPATIBILITY"
                                  : `MATCH RANK 0${index + 1}`}
                              </p>
                              <h2>{rec.career}</h2>
                            </div>
                          </div>

                          <div className="match-score">
                            <strong>{percentage}%</strong>
                            <span>Match</span>
                          </div>
                        </div>

                        <div className="match-progress">
                          <div
                            className="match-progress-fill"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>

                        <div className="career-description">
                          <p>{rec.description}</p>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>

              {/* Improvement Tips */}
              {result.improvement_tips && result.improvement_tips.length > 0 && (
                <div className="resume-panel resume-tips-panel">
                  <span className="panel-kicker">AI RECOMMENDATIONS</span>
                  <h2>How to Boost Your Resume for Top Roles</h2>
                  <div className="tips-list">
                    {result.improvement_tips.map((tip, idx) => (
                      <div key={idx} className="tip-item">
                        <div className="tip-number">{idx + 1}</div>
                        <p>{tip}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Re-analyze Button */}
              <div className="resume-bottom-actions">
                <button
                  className="dashboard-secondary-button"
                  onClick={handleReset}
                >
                  Upload Another Resume
                </button>
                <button
                  className="dashboard-primary-button"
                  onClick={() => navigate("/agent")}
                >
                  <SparklesIcon size={16} />
                  <span>Ask AI Assistant for Resume Strategy</span>
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default Resume;
