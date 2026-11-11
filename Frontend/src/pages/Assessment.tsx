import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import {
  ArrowRightIcon,
  ArrowLeftIcon,
  CheckIcon,
  SparklesIcon,
} from "../components/Icons";
import { API_BASE_URL } from "../pages/config";

interface Question {
  feature: string;
  question: string;
  min_rating: number;
  max_rating: number;
}

function Assessment() {
  const navigate = useNavigate();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [currentQuestion, setCurrentQuestion] = useState(0);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  /* =========================================
     LOAD QUESTIONS
  ========================================= */

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    const fetchQuestions = async () => {
      try {
        const response = await axios.get(
          `${API_BASE_URL}/assessment/questions`
        );

        if (!response.data || !Array.isArray(response.data.questions)) {
          throw new Error("Invalid question data.");
        }

        setQuestions(response.data.questions);
      } catch (err) {
        console.error("Questions error:", err);

        if (axios.isAxiosError(err)) {
          if (err.response?.status === 401) {
            localStorage.removeItem("token");
            navigate("/login");
            return;
          }

          setError(
            err.response?.data?.detail || "Unable to load assessment questions."
          );
        } else {
          setError("Unable to load assessment questions.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [navigate]);

  /* =========================================
     SELECT ANSWER
  ========================================= */

  const handleAnswer = (value: number) => {
    const current = questions[currentQuestion];

    if (!current) {
      return;
    }

    setAnswers((previous) => ({
      ...previous,
      [current.feature]: value,
    }));

    setError("");
  };

  /* =========================================
     NEXT QUESTION
  ========================================= */

  const goNext = () => {
    const current = questions[currentQuestion];

    if (!current) {
      return;
    }

    if (answers[current.feature] === undefined) {
      setError("Please select a rating to continue.");
      return;
    }

    setError("");

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((previous) => previous + 1);

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  };

  /* =========================================
     PREVIOUS QUESTION
  ========================================= */

  const goPrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion((previous) => previous - 1);
      setError("");

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  };

  /* =========================================
     SUBMIT ASSESSMENT
  ========================================= */

  const handleSubmit = async () => {
    const unanswered = questions.filter(
      (question) => answers[question.feature] === undefined
    );

    if (unanswered.length > 0) {
      setError(
        `Please complete all questions. ${unanswered.length} question${
          unanswered.length > 1 ? "s are" : " is"
        } remaining.`
      );
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const response = await axios.post(
        `${API_BASE_URL}/recommend`,
        {
          answers: answers,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      sessionStorage.setItem(
        "recommendationResult",
        JSON.stringify(response.data)
      );

      navigate("/result");
    } catch (err) {
      console.error("Recommendation error:", err);

      if (axios.isAxiosError(err)) {
        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          navigate("/login");
          return;
        }

        setError(
          err.response?.data?.detail || "Unable to generate recommendations."
        );
      } else {
        setError("Something went wrong while generating recommendations.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  /* =========================================
     LOADING
  ========================================= */

  if (loading) {
    return (
      <div className="dashboard-layout">
        <Sidebar />
        <div className="dashboard-main">
          <Topbar />
          <main className="assessment-page">
            <div className="assessment-loading">
              <div className="loading-spinner" />
              <h2>Preparing your diagnostic questions...</h2>
              <p>Calibrating dimensions across cognitive and skill competencies.</p>
            </div>
          </main>
        </div>
      </div>
    );
  }

  /* =========================================
     NO QUESTIONS / ERROR
  ========================================= */

  if (questions.length === 0) {
    return (
      <div className="dashboard-layout">
        <Sidebar />
        <div className="dashboard-main">
          <Topbar />
          <main className="assessment-page">
            <div className="assessment-error-card">
              <h2>Unable to load assessment</h2>
              <p>{error || "No assessment questions were found."}</p>
              <button
                className="dashboard-primary-button"
                onClick={() => navigate("/dashboard")}
              >
                Back to Dashboard
              </button>
            </div>
          </main>
        </div>
      </div>
    );
  }

  /* =========================================
     CURRENT QUESTION
  ========================================= */

  const question = questions[currentQuestion];
  const selectedAnswer = answers[question.feature];
  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const answeredCount = Object.keys(answers).length;
  const isLastQuestion = currentQuestion === questions.length - 1;

  /* =========================================
     CATEGORY
  ========================================= */

  let category = "Interests & Orientation";

  if (question.feature.startsWith("skill_")) {
    category = "Skills & Competencies";
  } else if (question.feature.startsWith("ability_")) {
    category = "Cognitive Abilities";
  }

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <div className="dashboard-main">
        <Topbar />

        <main className="assessment-page">
          {/* PAGE HEADER */}
          <section className="assessment-title">
            <div>
              <span className="panel-kicker">VOCATIONAL DIAGNOSTIC</span>
              <h1>Career Compatibility Assessment</h1>
              <p>
                Evaluate your personal inclination and competence. The model
                evaluates response distribution against industry occupation vectors.
              </p>
            </div>
          </section>

          {/* PROGRESS */}
          <section className="assessment-progress-card">
            <div className="assessment-progress-top">
              <div className="assessment-progress-text">
                <span>Progress Milestone</span>
                <strong>
                  Question {currentQuestion + 1} of {questions.length}
                </strong>
              </div>

              <div className="progress-percentage">
                {Math.round(progress)}%
              </div>
            </div>

            <div className="modern-progress-bar">
              <div
                className="modern-progress-fill"
                style={{
                  width: `${progress}%`,
                }}
              />
            </div>

            <div className="assessment-progress-footer">
              <span>{answeredCount} of {questions.length} completed</span>
              <span>{questions.length - answeredCount} remaining</span>
            </div>
          </section>

          {/* QUESTION CARD */}
          <section className="modern-question-card">
            <div className="question-top">
              <span className="question-badge">
                Item {currentQuestion + 1} of {questions.length}
              </span>
              <span className="question-category">{category}</span>
            </div>

            <h2>{question.question}</h2>

            <p className="question-instruction">
              Select the degree that best describes your natural inclination or skill:
            </p>

            {/* RATING OPTIONS */}
            <div className="modern-rating">
              {[
                { value: 1, label: "Very Low" },
                { value: 2, label: "Low" },
                { value: 3, label: "Moderate" },
                { value: 4, label: "High" },
                { value: 5, label: "Very High" },
              ].map(({ value, label }) => {
                const selected = selectedAnswer === value;

                return (
                  <button
                    key={value}
                    type="button"
                    className={`modern-rating-option ${selected ? "selected" : ""}`}
                    onClick={() => handleAnswer(value)}
                    disabled={submitting}
                  >
                    <span className="rating-number">{value}</span>
                    <span className="rating-text">{label}</span>
                    {selected && (
                      <span className="rating-check">
                        <CheckIcon size={14} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* ERROR */}
            {error && <div className="assessment-error">{error}</div>}

            {/* NAVIGATION */}
            <div className="assessment-navigation">
              <button
                type="button"
                className="assessment-back-button"
                onClick={goPrevious}
                disabled={currentQuestion === 0 || submitting}
              >
                <ArrowLeftIcon size={16} />
                <span>Previous</span>
              </button>

              {!isLastQuestion ? (
                <button
                  type="button"
                  className="dashboard-primary-button assessment-next-button"
                  onClick={goNext}
                  disabled={submitting}
                >
                  <span>Next Dimension</span>
                  <ArrowRightIcon size={16} />
                </button>
              ) : (
                <button
                  type="button"
                  className="dashboard-primary-button assessment-next-button submit-accent"
                  onClick={handleSubmit}
                  disabled={submitting}
                >
                  {submitting ? (
                    <span>Synthesizing Model...</span>
                  ) : (
                    <>
                      <span>Complete & Generate Recommendations</span>
                      <CheckIcon size={16} />
                    </>
                  )}
                </button>
              )}
            </div>
          </section>

          {/* ASSESSMENT TIP */}
          <section className="assessment-tip">
            <div className="tip-icon-box">
              <SparklesIcon size={18} />
            </div>
            <div>
              <strong>Methodology Note</strong>
              <p>
                Objective honesty yields the most accurate occupational match.
                Avoid answering what you think is "correct" — this model values
                differentiated self-appraisal over uniform high marks.
              </p>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

export default Assessment;
