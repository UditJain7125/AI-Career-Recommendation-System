import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import {
  CompassIcon,
  BookOpenIcon,
  SearchIcon,
  SparklesIcon,
  ArrowRightIcon,
  CloseIcon,
  CheckIcon,
} from "../components/Icons";
import { API_BASE_URL } from "./config";

interface Career {
  occupation_code: string;
  career: string;
  description: string;
  category: string;
  education: string;
  skills: string[];
}

function Careers() {
  const navigate = useNavigate();

  const [allCareers, setAllCareers] = useState<Career[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedEducation, setSelectedEducation] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;

  const [activeModalCareer, setActiveModalCareer] = useState<Career | null>(null);

  useEffect(() => {
    const fetchCareers = async () => {
      setLoading(true);
      setError("");

      try {
        // Attempt to fetch from backend API first
        const response = await axios.get(`${API_BASE_URL}/careers?limit=2000`, {
          timeout: 4000,
        });
        if (response.data && response.data.careers) {
          setAllCareers(response.data.careers);
          return;
        }
      } catch (backendErr) {
        console.warn("Backend API not reachable, falling back to static catalog:", backendErr);
      }

      // Fallback to static catalog in public folder (works everywhere, including GitHub Pages)
      try {
        const publicRes = await fetch("./career_catalog.json");
        if (!publicRes.ok) throw new Error("Could not load catalog file");
        const data: Career[] = await publicRes.json();
        setAllCareers(data);
      } catch (fallbackErr) {
        console.error("Failed to load catalog:", fallbackErr);
        setError("Unable to load careers directory. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchCareers();
  }, []);

  useEffect(() => {
    if (allCareers.length > 0) {
      setLoading(false);
    }
  }, [allCareers]);

  // Extract distinct categories and education levels
  const categories = useMemo(() => {
    const cats = new Set<string>();
    allCareers.forEach((c) => {
      if (c.category) cats.add(c.category);
    });
    return ["All", ...Array.from(cats).sort()];
  }, [allCareers]);

  const educationLevels = useMemo(() => {
    const edus = new Set<string>();
    allCareers.forEach((c) => {
      if (c.education) edus.add(c.education);
    });
    return ["All", ...Array.from(edus).sort()];
  }, [allCareers]);

  // Filtering
  const filteredCareers = useMemo(() => {
    return allCareers.filter((c) => {
      const matchesSearch =
        !search.trim() ||
        c.career.toLowerCase().includes(search.toLowerCase()) ||
        c.description.toLowerCase().includes(search.toLowerCase()) ||
        c.skills.some((s) => s.toLowerCase().includes(search.toLowerCase()));

      const matchesCat =
        selectedCategory === "All" || c.category === selectedCategory;

      const matchesEdu =
        selectedEducation === "All" || c.education === selectedEducation;

      return matchesSearch && matchesCat && matchesEdu;
    });
  }, [allCareers, search, selectedCategory, selectedEducation]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedCategory, selectedEducation]);

  // Pagination calculation
  const totalPages = Math.max(1, Math.ceil(filteredCareers.length / itemsPerPage));
  const paginatedCareers = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredCareers.slice(start, start + itemsPerPage);
  }, [filteredCareers, currentPage]);

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <div className="dashboard-main">
        <Topbar />

        <main className="dashboard-content">
          {/* Hero Banner */}
          <section className="careers-hero-section">
            <div className="careers-hero-content">
              <div className="welcome-badge">
                <span className="welcome-badge-dot" />
                <span>CAREER DIRECTORY & ENCYCLOPEDIA</span>
              </div>
              <h1>Explore 1,000+ Verified Occupational Pathways</h1>
              <p>
                Browse through real-world career definitions, required core skill sets,
                and educational benchmarks curated from the O*NET occupational database.
              </p>
            </div>
          </section>

          {/* Search & Filter Toolbar */}
          <div className="careers-toolbar">
            <div className="careers-search-box">
              <SearchIcon size={18} className="careers-search-icon" />
              <input
                type="text"
                placeholder="Search by career title, industry, or skills (e.g. Python, Medical, Design)..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  type="button"
                  className="careers-search-clear"
                  onClick={() => setSearch("")}
                >
                  <CloseIcon size={14} />
                </button>
              )}
            </div>

            <div className="careers-filters">
              <div className="filter-group">
                <label>Category</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label>Education</label>
                <select
                  value={selectedEducation}
                  onChange={(e) => setSelectedEducation(e.target.value)}
                >
                  {educationLevels.map((edu) => (
                    <option key={edu} value={edu}>
                      {edu}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Results Summary */}
          <div className="careers-results-meta">
            <span>
              Showing <strong>{filteredCareers.length}</strong> matching careers
              {selectedCategory !== "All" && ` in ${selectedCategory}`}
              {selectedEducation !== "All" && ` • ${selectedEducation}`}
            </span>
            {(search || selectedCategory !== "All" || selectedEducation !== "All") && (
              <button
                className="careers-reset-button"
                onClick={() => {
                  setSearch("");
                  setSelectedCategory("All");
                  setSelectedEducation("All");
                }}
              >
                Clear all filters
              </button>
            )}
          </div>

          {/* Content States */}
          {loading ? (
            <div className="dashboard-loading" style={{ margin: "40px auto" }}>
              <div className="loading-spinner" />
              <h2>Loading Career Database...</h2>
              <p>Indexing 1,000+ career pathways, competencies, and educational standards.</p>
            </div>
          ) : error ? (
            <div className="dashboard-error-card">
              <h2>Unable to load careers</h2>
              <p>{error}</p>
              <button
                className="dashboard-primary-button"
                onClick={() => window.location.reload()}
              >
                Retry
              </button>
            </div>
          ) : paginatedCareers.length === 0 ? (
            <div className="empty-recommendation" style={{ padding: "60px 20px" }}>
              <div className="empty-icon-circle">
                <BookOpenIcon size={28} />
              </div>
              <h3>No careers matched your search</h3>
              <p>Try searching for a broader keyword or resetting your category filters.</p>
              <button
                className="dashboard-primary-button"
                onClick={() => {
                  setSearch("");
                  setSelectedCategory("All");
                  setSelectedEducation("All");
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              {/* Careers Grid */}
              <div className="careers-cards-grid">
                {paginatedCareers.map((c) => (
                  <article key={c.occupation_code} className="career-explore-card">
                    <div className="career-card-top-meta">
                      <span className="career-category-pill">{c.category}</span>
                      <span className="career-code-tag">{c.occupation_code}</span>
                    </div>

                    <h3 className="career-explore-title">{c.career}</h3>

                    <p className="career-explore-desc">{c.description}</p>

                    <div className="career-explore-education">
                      <span className="education-icon">🎓</span>
                      <span className="education-text">{c.education}</span>
                    </div>

                    <div className="career-explore-skills">
                      <span className="skills-heading">Key Competencies:</span>
                      <div className="career-skills-pill-wrap">
                        {c.skills.slice(0, 4).map((skill, idx) => (
                          <span key={idx} className="career-skill-pill">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <button
                      className="career-explore-detail-btn"
                      onClick={() => setActiveModalCareer(c)}
                    >
                      <span>Explore In-Depth</span>
                      <ArrowRightIcon size={14} />
                    </button>
                  </article>
                ))}
              </div>

              {/* Pagination Bar */}
              {totalPages > 1 && (
                <div className="careers-pagination">
                  <button
                    className="pagination-btn"
                    disabled={currentPage === 1}
                    onClick={() => {
                      setCurrentPage((p) => Math.max(1, p - 1));
                      window.scrollTo({ top: 200, behavior: "smooth" });
                    }}
                  >
                    Previous
                  </button>

                  <span className="pagination-info">
                    Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
                  </span>

                  <button
                    className="pagination-btn"
                    disabled={currentPage === totalPages}
                    onClick={() => {
                      setCurrentPage((p) => Math.min(totalPages, p + 1));
                      window.scrollTo({ top: 200, behavior: "smooth" });
                    }}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}

          {/* Quick Assessment Callout Banner */}
          <section className="careers-assessment-cta">
            <div className="cta-content">
              <div className="cta-icon-circle">
                <CompassIcon size={28} />
              </div>
              <div>
                <h3>Want to know how you align with these careers?</h3>
                <p>
                  Take our 68-question diagnostic assessment to receive statistical compatibility scores.
                </p>
              </div>
            </div>
            <button
              className="dashboard-primary-button"
              onClick={() => navigate("/assessment")}
            >
              <span>Take Assessment</span>
              <ArrowRightIcon size={16} />
            </button>
          </section>
        </main>
      </div>

      {/* Career Details Modal */}
      {activeModalCareer && (
        <div
          className="career-modal-backdrop"
          onClick={() => setActiveModalCareer(null)}
        >
          <div
            className="career-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <div className="welcome-badge">
                  <span className="welcome-badge-dot" />
                  <span>{activeModalCareer.category}</span>
                </div>
                <h2>{activeModalCareer.career}</h2>
                <span className="modal-code">
                  O*NET-SOC Code: {activeModalCareer.occupation_code}
                </span>
              </div>
              <button
                className="modal-close-btn"
                onClick={() => setActiveModalCareer(null)}
                aria-label="Close dialog"
              >
                <CloseIcon size={18} />
              </button>
            </div>

            <div className="modal-body">
              <div className="modal-section">
                <h4>Role Overview</h4>
                <p className="modal-desc">{activeModalCareer.description}</p>
              </div>

              <div className="modal-section">
                <h4>Educational Benchmark</h4>
                <div className="modal-edu-box">
                  <span className="edu-big-icon">🎓</span>
                  <div>
                    <strong>{activeModalCareer.education}</strong>
                    <p>Standard qualification expected in modern industry hiring practices.</p>
                  </div>
                </div>
              </div>

              <div className="modal-section">
                <h4>Core Essential Skills & Dimensions</h4>
                <div className="modal-skills-list">
                  {activeModalCareer.skills.map((skill, idx) => (
                    <div key={idx} className="modal-skill-item">
                      <CheckIcon size={16} className="modal-skill-check" />
                      <span>{skill}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button
                className="dashboard-secondary-button"
                onClick={() => setActiveModalCareer(null)}
              >
                Close
              </button>
              <button
                className="dashboard-primary-button"
                onClick={() => {
                  setActiveModalCareer(null);
                  navigate("/agent");
                }}
              >
                <SparklesIcon size={16} />
                <span>Ask AI About This Role</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Careers;
