import os
import io
import re
import json
import numpy as np
import pandas as pd
from typing import Dict, Any, List
from pypdf import PdfReader
from groq import Groq
from dotenv import load_dotenv

from recommendation.recommenation import recommend_careers, feature_columns

load_dotenv()

api_key = os.getenv("GROQ_API_KEY")
client = Groq(api_key=api_key) if api_key else None

# Ordered by reliability for JSON output on Groq.
# llama-3.3-70b-versatile is first because gpt-oss reasoning models often
# return an empty body in JSON mode ("json_validate_failed", failed_generation: '').
MODEL_CANDIDATES = [
    "llama-3.3-70b-versatile",
    "openai/gpt-oss-120b",
    "openai/gpt-oss-20b",
]

SYSTEM_PROMPT = """You are an expert ATS resume analyst and O*NET career profiler.
Analyze the resume and return ONLY a compact valid JSON object. No extra text.

{
  "name": "Candidate Name",
  "candidate_summary": "1-2 sentence profile",
  "ats_score": 85,
  "skills_found": ["Skill1", "Skill2"],
  "education": "Degree / Institution",
  "experience_level": "Entry|Mid|Senior",
  "suggested_improvements": ["Tip1", "Tip2"],
  "is_physical_job": false,
  "domain": "software|data|design|business|healthcare|education|law|finance|other",
  "feature_scores": {
    "skill_active_learning": 3.5,
    "skill_active_listening": 3.0,
    "skill_critical_thinking": 4.0,
    "skill_learning_strategies": 3.5,
    "skill_mathematics": 3.5,
    "skill_monitoring": 3.5,
    "skill_reading_comprehension": 4.0,
    "skill_science": 3.0,
    "skill_speaking": 3.5,
    "skill_writing": 3.5,
    "interest_artistic": 2.5,
    "interest_conventional": 3.0,
    "interest_enterprising": 3.0,
    "interest_investigative": 4.0,
    "interest_realistic": 2.0,
    "interest_social": 3.0,
    "ability_deductive_reasoning": 4.0,
    "ability_inductive_reasoning": 4.0,
    "ability_information_ordering": 3.5,
    "ability_mathematical_reasoning": 3.5,
    "ability_number_facility": 3.5,
    "ability_fluency_of_ideas": 3.5,
    "ability_originality": 3.5,
    "ability_problem_sensitivity": 4.0,
    "ability_memorization": 3.5,
    "ability_visualization": 3.5,
    "ability_written_comprehension": 4.0,
    "ability_written_expression": 3.5,
    "ability_oral_comprehension": 3.5,
    "ability_oral_expression": 3.5,
    "ability_selective_attention": 3.5,
    "ability_perceptual_speed": 3.0,
    "ability_category_flexibility": 3.5,
    "ability_time_sharing": 3.0,
    "ability_near_vision": 3.5,
    "ability_speed_of_closure": 3.0,
    "ability_flexibility_of_closure": 3.0
  }
}

SCORING RULES (1.0=very low, 5.0=very high):
- Score based on the resume's actual domain, skills, and experience.
- interest_investigative: HIGH (4-5) for tech/science, LOW (1-2) for physical/trade jobs.
- interest_realistic: HIGH (4-5) for physical/trade jobs, LOW (1-2) for desk/knowledge workers.
- ability_deductive_reasoning, problem_sensitivity: HIGH for software/analyst/research roles.
- Keep scores realistic — do NOT give 3.0 for everything.
"""


def extract_text_from_pdf(pdf_bytes: bytes) -> str:
    reader = PdfReader(io.BytesIO(pdf_bytes))
    extracted = []
    for page in reader.pages:
        text = page.extract_text()
        if text:
            extracted.append(text)
    full_text = "\n".join(extracted).strip()
    return full_text


def _parse_json_loose(raw: str) -> Dict[str, Any]:
    """Parse JSON even if the model wrapped it in code fences or added extra text."""
    raw = (raw or "").strip()
    if not raw:
        raise ValueError("Model returned an empty response")

    # Strip ```json ... ``` fences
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

    # Truncate text if excessively long to prevent token overflow
    truncated_text = resume_text[:8000]

    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {
            "role": "user",
            "content": f"Resume Text:\n{truncated_text}\n\nReturn the JSON object only.",
        },
    ]

    last_error = None

    for model in MODEL_CANDIDATES:
        # Try strict JSON mode first, then plain mode with lenient parsing
        for use_json_mode in (True, False):
            try:
                kwargs: Dict[str, Any] = {
                    "model": model,
                    "messages": messages,
                    "temperature": 0.2,
                    "max_completion_tokens": 2048,
                }
                if use_json_mode:
                    kwargs["response_format"] = {"type": "json_object"}
                if model.startswith("openai/gpt-oss"):
                    # Keep reasoning short so tokens are left for the JSON output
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


def build_student_profile_vector(ai_scores: Dict[str, float]) -> List[float]:
    """
    Constructs the exact 68-element feature vector matching model/feature_columns.pkl.
    The LLM scores as many dimensions as it can. This function maps them in the correct
    order with safe fallbacks for any missing keys.
    """
    # Safe neutral defaults for any dimension the LLM might have missed
    PHYSICAL_DEFAULT = 1.5   # desk workers don't need high physical scores
    COGNITIVE_DEFAULT = 3.0  # neutral cognitive baseline
    SENSORY_DEFAULT = 2.5    # neutral sensory baseline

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

    profile = []
    for col in feature_columns:
        try:
            value = float(ai_scores.get(col, 0))
        except (TypeError, ValueError):
            value = 0.0

        if value > 0:
            score = value
        elif col in PHYSICAL_COLS:
            score = PHYSICAL_DEFAULT
        elif col in SENSORY_COLS:
            score = SENSORY_DEFAULT
        else:
            score = COGNITIVE_DEFAULT

        profile.append(max(1.0, min(5.0, score)))

    return profile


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

    # 2. Extract skills and features via AI
    ai_analysis = analyze_resume_with_ai(text)

    # 3. Create the 68-dimension ML vector
    feature_scores = ai_analysis.get("feature_scores", {}) or {}
    profile_vector = build_student_profile_vector(feature_scores)

    # 4. Feed into existing ML cosine recommendation engine
    recommendations = recommend_careers(profile_vector, top_n=top_n)

    return _to_native({
        "candidate_name": ai_analysis.get("name", "Applicant"),
        "summary": ai_analysis.get("candidate_summary", ""),
        "ats_score": ai_analysis.get("ats_score", 75),
        "skills_detected": ai_analysis.get("skills_found", []),
        "education": ai_analysis.get("education", "Higher Education"),
        "experience_level": ai_analysis.get("experience_level", "Entry-Level"),
        "improvement_tips": ai_analysis.get("suggested_improvements", []),
        "recommendations": recommendations,
    })