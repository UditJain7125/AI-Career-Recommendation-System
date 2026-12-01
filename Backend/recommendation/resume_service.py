import os
import io
import re
import json
import numpy as np
import pandas as pd
from typing import Dict, Any, List, Optional, Tuple
from pypdf import PdfReader
from groq import Groq
from dotenv import load_dotenv
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from recommendation.recommenation import (
    feature_columns,
    scaler,
    X_scaled,
    career_info,
)

load_dotenv()

api_key = os.getenv("GROQ_API_KEY")
client = Groq(api_key=api_key) if api_key else None

# Active chat models available on this Groq API key (ordered by JSON reliability).
MODEL_CANDIDATES = [
    "openai/gpt-oss-120b",
    "openai/gpt-oss-20b",
    "qwen/qwen3.8-27b",
]

ONET_CATEGORIES = [
    "Architecture & Engineering",
    "Arts, Design & Media",
    "Building & Grounds Cleaning",
    "Business & Financial",
    "Community & Social Service",
    "Computer & Mathematics",
    "Construction & Extraction",
    "Educational Instruction",
    "Farming, Fishing & Forestry",
    "Food Preparation & Serving",
    "Healthcare Practitioners",
    "Healthcare Support",
    "Installation, Maintenance & Repair",
    "Legal",
    "Life, Physical & Social Science",
    "Management",
    "Military Specific",
    "Office & Administrative Support",
    "Personal Care & Service",
    "Production",
    "Protective Service",
    "Sales & Related",
    "Transportation & Material Moving",
]

CATALOG_PATH = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
    "model",
    "career_catalog.json",
)

_catalog_cache: Optional[List[Dict[str, Any]]] = None
_tfidf_vectorizer: Optional[TfidfVectorizer] = None
_tfidf_matrix: Any = None


def _get_catalog_and_index() -> Tuple[List[Dict[str, Any]], TfidfVectorizer, Any]:
    """Load O*NET career catalog and build a cached TF-IDF index for fast semantic matching."""
    global _catalog_cache, _tfidf_vectorizer, _tfidf_matrix
    if _catalog_cache is None or _tfidf_vectorizer is None or _tfidf_matrix is None:
        if os.path.exists(CATALOG_PATH):
            with open(CATALOG_PATH, "r", encoding="utf-8") as f:
                raw_catalog = json.load(f)
            by_code = {item["occupation_code"]: item for item in raw_catalog}
        else:
            by_code = {}

        # Align catalog entries 1:1 with career_info row order so ML & TF-IDF indices match
        aligned: List[Dict[str, Any]] = []
        docs: List[str] = []
        for _, row in career_info.iterrows():
            code = row["occupation_code"]
            cat_item = by_code.get(code, {})
            title = str(row["career"])
            desc = str(row["description"])
            category = str(cat_item.get("category", ""))
            skills = cat_item.get("skills", [])
            aligned.append(
                {
                    "occupation_code": code,
                    "career": title,
                    "description": desc,
                    "category": category,
                    "skills": skills,
                }
            )
            # Repeat title to give role names higher weight than generic description prose
            doc = f"{title} {title} {title} {category} {' '.join(skills)} {desc}"
            docs.append(doc)

        vectorizer = TfidfVectorizer(stop_words="english", ngram_range=(1, 2))
        matrix = vectorizer.fit_transform(docs)
        _catalog_cache = aligned
        _tfidf_vectorizer = vectorizer
        _tfidf_matrix = matrix

    return _catalog_cache, _tfidf_vectorizer, _tfidf_matrix


SYSTEM_PROMPT = f"""You are an expert ATS resume analyst and O*NET career profiler.
Analyze the resume and return ONLY a compact valid JSON object with no markdown or commentary.

JSON schema:
{{
  "name": "Candidate Name",
  "candidate_summary": "1-2 sentence profile",
  "ats_score": 85,
  "skills_found": ["Skill1", "Skill2"],
  "education": "Highest degree / institution",
  "experience_level": "Entry|Mid|Senior",
  "suggested_improvements": ["Tip1", "Tip2", "Tip3"],
  "matching_categories": ["Primary O*NET Category", "Secondary O*NET Category"],
  "target_roles": ["Role Title 1", "Role Title 2", "Role Title 3", "Role Title 4"],
  "is_physical_job": false,
  "feature_scores": {{
    "skill_active_learning": 4.0,
    "skill_active_listening": 3.5,
    "skill_critical_thinking": 4.2,
    "skill_learning_strategies": 3.8,
    "skill_mathematics": 3.5,
    "skill_monitoring": 3.8,
    "skill_reading_comprehension": 4.0,
    "skill_science": 2.5,
    "skill_speaking": 3.5,
    "skill_writing": 3.5,
    "interest_artistic": 2.5,
    "interest_conventional": 3.5,
    "interest_enterprising": 3.0,
    "interest_investigative": 4.5,
    "interest_realistic": 2.0,
    "interest_social": 3.0,
    "ability_deductive_reasoning": 4.2,
    "ability_inductive_reasoning": 4.0,
    "ability_information_ordering": 4.0,
    "ability_mathematical_reasoning": 3.5,
    "ability_number_facility": 3.5,
    "ability_fluency_of_ideas": 3.8,
    "ability_originality": 3.6,
    "ability_problem_sensitivity": 4.2,
    "ability_memorization": 3.2,
    "ability_visualization": 3.5,
    "ability_written_comprehension": 4.0,
    "ability_written_expression": 3.8,
    "ability_oral_comprehension": 3.5,
    "ability_oral_expression": 3.5,
    "ability_selective_attention": 3.5,
    "ability_perceptual_speed": 3.2,
    "ability_category_flexibility": 3.8,
    "ability_time_sharing": 3.0
  }}
}}

VALID O*NET CATEGORIES (choose 1-3 exact matches from this list for matching_categories):
{", ".join(ONET_CATEGORIES)}

SCORING RULES (1.0=very low, 5.0=very high):
- Score strictly based on the resume's actual profession, domain, and technical/practical background.
- matching_categories MUST use exact names from the valid O*NET categories list above.
- target_roles should name standard occupational titles fitting the candidate (e.g. "Software Developers", "Web Developers", "Database Administrators").
"""


def extract_text_from_pdf(pdf_bytes: bytes) -> str:
    reader = PdfReader(io.BytesIO(pdf_bytes))
    extracted = []
    for page in reader.pages:
        text = page.extract_text()
        if text:
            extracted.append(text)
    return "\n".join(extracted).strip()


def _parse_json_loose(raw: str) -> Dict[str, Any]:
    """Parse JSON even if the model wrapped it in code fences or added extra text."""
    raw = (raw or "").strip()
    if not raw:
        raise ValueError("Model returned an empty response")

    raw = re.sub(r"^```(?:json)?\s*|\s*```$", "", raw, flags=re.MULTILINE).strip()

    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", raw, re.DOTALL)
        if match:
            return json.loads(match.group(0))
        raise


def analyze_resume_with_ai(resume_text: str) -> Dict[str, Any]:
    if not client:
        raise ValueError("GROQ_API_KEY is not configured in .env")

    truncated_text = resume_text[:8000]

    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {
            "role": "user",
            "content": f"Resume Text:\n{truncated_text}\n\nReturn only the JSON object.",
        },
    ]

    last_error = None

    for model in MODEL_CANDIDATES:
        # Try plain completion first for reasoning models (avoids Groq 400 json_validate_failed),
        # then strict json_object as fallback.
        for use_json_mode in (False, True):
            try:
                kwargs: Dict[str, Any] = {
                    "model": model,
                    "messages": messages,
                    "temperature": 0.2,
                    "max_completion_tokens": 2500,
                }
                if use_json_mode:
                    kwargs["response_format"] = {"type": "json_object"}
                if model.startswith("openai/gpt-oss"):
                    kwargs["reasoning_effort"] = "low"

                response = client.chat.completions.create(**kwargs)
                raw_content = response.choices[0].message.content or ""
                data = _parse_json_loose(raw_content)

                if not isinstance(data, dict):
                    raise ValueError("Model did not return a JSON object")
                return data
            except Exception as e:
                last_error = e
                print(f"[resume_service] {model} (json_mode={use_json_mode}) failed: {e}")
                continue

    raise ValueError(
        "The AI service could not analyze this resume right now. "
        f"Please try again. (Details: {last_error})"
    )


def build_student_profile_vector(
    ai_scores: Dict[str, float],
    is_physical_job: bool = False,
) -> List[float]:
    """
    Constructs a calibrated 68-element O*NET feature vector matching model/feature_columns.pkl.
    Uses dataset scaler means as neutral baselines so unmentioned sensory/physical attributes
    do not skew cosine similarity toward extreme outliers.
    """
    PHYSICAL_COLS = {
        "ability_stamina", "ability_static_strength", "ability_dynamic_strength",
        "ability_explosive_strength", "ability_trunk_strength",
        "ability_gross_body_coordination", "ability_gross_body_equilibrium",
        "ability_multilimb_coordination", "ability_dynamic_flexibility",
        "ability_extent_flexibility", "ability_speed_of_limb_movement",
        "ability_reaction_time", "ability_rate_control", "ability_response_orientation",
    }
    SENSORY_COLS = {
        "ability_far_vision", "ability_night_vision", "ability_peripheral_vision",
        "ability_depth_perception", "ability_spatial_orientation", "ability_glare_sensitivity",
        "ability_sound_localization", "ability_hearing_sensitivity", "ability_auditory_attention",
    }

    means = getattr(scaler, "mean_", None)
    scales = getattr(scaler, "scale_", None)
    col_min = career_info[feature_columns].min().to_numpy()
    col_max = career_info[feature_columns].max().to_numpy()

    profile = []
    for idx, col in enumerate(feature_columns):
        mean_val = float(means[idx]) if means is not None else 3.0
        scale_val = float(scales[idx]) if scales is not None else 0.7

        try:
            raw_val = float(ai_scores.get(col, 0))
        except (TypeError, ValueError):
            raw_val = 0.0

        if raw_val > 0:
            # Map LLM's 1..5 rating onto calibrated O*NET z-range (-1.6..+1.6 std devs)
            z = ((max(1.0, min(5.0, raw_val)) - 3.0) / 2.0) * 1.6
            val = mean_val + z * scale_val
        elif col in PHYSICAL_COLS:
            # Desk roles sit near the lower quartile (-0.8 std); physical jobs near upper (+0.8 std)
            val = mean_val + (0.8 if is_physical_job else -0.8) * scale_val
        elif col in SENSORY_COLS:
            # Neutral dataset mean for unmentioned sensory traits unless physical/outdoor job
            val = mean_val + (0.4 if is_physical_job else -0.4) * scale_val
        else:
            val = mean_val

        bounded = max(float(col_min[idx]), min(float(col_max[idx]), val))
        profile.append(bounded)

    return profile


def _rank_hybrid_careers(
    profile_vector: List[float],
    ai_analysis: Dict[str, Any],
    resume_text: str,
    top_n: int = 5,
) -> List[Dict[str, Any]]:
    """
    Combines calibrated 68-dimension O*NET ML cosine similarity with O*NET category alignment
    and TF-IDF role/skill matching so resume predictions stay strictly domain-accurate.
    """
    catalog, vectorizer, tfidf_matrix = _get_catalog_and_index()

    # 1. Calibrated 68-dim O*NET ML cosine similarity across all 1,016 careers
    student_df = pd.DataFrame([profile_vector], columns=feature_columns)
    student_scaled = scaler.transform(student_df)
    ml_sims = cosine_similarity(student_scaled, X_scaled)[0]
    ml_norm = np.clip((ml_sims + 1.0) / 2.0, 0.0, 1.0)

    # 2. Semantic TF-IDF match between resume role/skills profile and career titles/descriptions
    target_roles = ai_analysis.get("target_roles") or []
    skills_found = ai_analysis.get("skills_found") or []
    summary = str(ai_analysis.get("candidate_summary") or "")
    education = str(ai_analysis.get("education") or "")

    query_parts = (
        list(target_roles) * 3
        + list(skills_found) * 2
        + [summary, education, resume_text[:1500]]
    )
    query_text = " ".join(str(p) for p in query_parts if p)
    q_vec = vectorizer.transform([query_text])
    text_sims = cosine_similarity(q_vec, tfidf_matrix)[0]
    max_text = float(np.max(text_sims)) if len(text_sims) else 1.0
    text_norm = text_sims / max_text if max_text > 0 else text_sims

    # 3. O*NET domain category alignment
    matching_cats = [str(c).strip() for c in (ai_analysis.get("matching_categories") or [])]
    primary_cat = matching_cats[0] if len(matching_cats) > 0 else ""
    secondary_cats = set(matching_cats[1:])

    target_role_lowers = [str(r).lower().strip() for r in target_roles if r]

    hybrid_scores = np.zeros(len(catalog), dtype=float)
    for idx, item in enumerate(catalog):
        cat = item["category"]
        title_lower = item["career"].lower()

        if primary_cat and cat == primary_cat:
            cat_score = 1.0
        elif cat in secondary_cats:
            cat_score = 0.72
        else:
            cat_score = 0.15 if matching_cats else 0.5

        title_bonus = 0.0
        for role in target_role_lowers:
            if role == title_lower or role in title_lower or title_lower in role:
                title_bonus = 0.12
                break

        score = (
            0.30 * float(ml_norm[idx])
            + 0.40 * float(text_norm[idx])
            + 0.30 * cat_score
            + title_bonus
        )
        hybrid_scores[idx] = min(0.97, max(0.0, score))

    top_indices = np.argsort(hybrid_scores)[::-1][:top_n]

    recommendations = []
    for index in top_indices:
        item = catalog[int(index)]
        recommendations.append(
            {
                "occupation_code": item["occupation_code"],
                "career": item["career"],
                "description": item["description"],
                "similarity_score": round(float(hybrid_scores[int(index)]), 4),
            }
        )

    return recommendations


def _to_native(obj: Any) -> Any:
    """Convert numpy/pandas values to plain Python types so FastAPI can serialize them."""
    if isinstance(obj, dict):
        return {str(k): _to_native(v) for k, v in obj.items()}
    if isinstance(obj, (list, tuple, set)):
        return [_to_native(v) for v in obj]
    if isinstance(obj, np.ndarray):
        return [_to_native(v) for v in obj.tolist()]
    if isinstance(obj, np.generic):
        return obj.item()
    if isinstance(obj, pd.DataFrame):
        return _to_native(obj.to_dict(orient="records"))
    if isinstance(obj, pd.Series):
        return _to_native(obj.to_dict())
    return obj


def process_resume_and_recommend(pdf_bytes: bytes, top_n: int = 5) -> Dict[str, Any]:
    # 1. Extract text from PDF
    text = extract_text_from_pdf(pdf_bytes)
    if not text or len(text.strip()) < 40:
        raise ValueError(
            "Could not extract readable text from PDF. Ensure the file is not an empty or scanned image."
        )

    # 2. Extract skills, domain categories, and feature dimensions via AI
    ai_analysis = analyze_resume_with_ai(text)

    # 3. Create calibrated 68-dimension O*NET ML vector
    feature_scores = ai_analysis.get("feature_scores", {}) or {}
    is_physical = bool(ai_analysis.get("is_physical_job", False))
    profile_vector = build_student_profile_vector(feature_scores, is_physical_job=is_physical)

    # 4. Run hybrid O*NET ML + semantic role/skill career ranking
    recommendations = _rank_hybrid_careers(profile_vector, ai_analysis, text, top_n=top_n)

    return _to_native(
        {
            "candidate_name": ai_analysis.get("name", "Applicant"),
            "summary": ai_analysis.get("candidate_summary", ""),
            "ats_score": int(ai_analysis.get("ats_score", 75)),
            "skills_detected": ai_analysis.get("skills_found", []),
            "education": ai_analysis.get("education", "Higher Education"),
            "experience_level": ai_analysis.get("experience_level", "Entry-Level"),
            "improvement_tips": ai_analysis.get("suggested_improvements", []),
            "recommendations": recommendations,
        }
    )
