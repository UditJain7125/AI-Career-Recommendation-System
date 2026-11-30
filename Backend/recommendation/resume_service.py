import os
import io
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

def extract_text_from_pdf(pdf_bytes: bytes) -> str:
    reader = PdfReader(io.BytesIO(pdf_bytes))
    extracted = []
    for page in reader.pages:
        text = page.extract_text()
        if text:
            extracted.append(text)
    full_text = "\n".join(extracted).strip()
    return full_text

def analyze_resume_with_ai(resume_text: str) -> Dict[str, Any]:
    if not client:
        raise ValueError("GROQ_API_KEY is not configured in .env")

    # Truncate text if excessively long to prevent token overflow
    truncated_text = resume_text[:8000]

    system_prompt = """
You are an expert ATS resume analyst and career counselor.
Analyze the provided resume and return a structured JSON response.

Return ONLY a valid JSON object matching this schema:
{
  "name": "Candidate Name or Unknown",
  "candidate_summary": "1-2 sentence professional profile overview",
  "ats_score": 85,
  "skills_found": ["Skill 1", "Skill 2", ...],
  "education": "Highest degree / institution found",
  "experience_level": "Entry / Mid / Senior",
  "suggested_improvements": ["Tip 1", "Tip 2", "Tip 3"],
  "feature_scores": {
    "skill_active_learning": 3.5,
    "skill_active_listening": 3.0,
    "skill_critical_thinking": 4.0,
    "skill_learning_strategies": 3.0,
    "skill_mathematics": 3.5,
    "skill_monitoring": 3.0,
    "skill_reading_comprehension": 4.0,
    "skill_science": 3.0,
    "skill_speaking": 3.5,
    "skill_writing": 3.5,
    "interest_artistic": 2.5,
    "interest_conventional": 3.5,
    "interest_enterprising": 3.0,
    "interest_investigative": 4.0,
    "interest_realistic": 2.5,
    "interest_social": 3.0
  }
}

Guidelines for feature_scores:
- Each score must be between 1.0 (lowest) and 5.0 (highest).
- Score based on clear evidence from their technical stack, coursework, projects, and domain interests.
- Include reasonable baseline defaults (e.g. 3.0) if neutral.
"""

    # Use openai/gpt-oss-20b or openai/gpt-oss-120b which is active and available on this Groq key
    response = client.chat.completions.create(
        model="openai/gpt-oss-20b",
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": f"Resume Text:\n{truncated_text}"}
        ],
        temperature=0.2,
        response_format={"type": "json_object"}
    )

    raw_content = response.choices[0].message.content or "{}"
    data = json.loads(raw_content)
    return data

def build_student_profile_vector(ai_scores: Dict[str, float]) -> List[float]:
    """
    Constructs the exact 68-element feature vector matching model/feature_columns.pkl.
    Fills specific AI-evaluated dimensions and sets healthy baseline averages for physical abilities.
    """
    profile = []
    for col in feature_columns:
        if col in ai_scores:
            score = float(ai_scores[col])
        elif col.startswith("ability_"):
            # Cognitive / Analytical abilities inherit from critical thinking / math if applicable
            if "reasoning" in col or "problem" in col:
                score = float(ai_scores.get("skill_critical_thinking", 3.2))
            elif "mathematical" in col or "number" in col:
                score = float(ai_scores.get("skill_mathematics", 3.0))
            elif "comprehension" in col or "expression" in col:
                score = float(ai_scores.get("skill_reading_comprehension", 3.2))
            else:
                score = 3.0  # neutral average baseline for psychomotor/sensory dimensions
        elif col.startswith("interest_"):
            score = float(ai_scores.get(col, 3.0))
        elif col.startswith("skill_"):
            score = float(ai_scores.get(col, 3.0))
        else:
            score = 3.0

        # Bound score between 1.0 and 5.0
        score = max(1.0, min(5.0, score))
        profile.append(score)

    return profile

def process_resume_and_recommend(pdf_bytes: bytes, top_n: int = 5) -> Dict[str, Any]:
    # 1. Extract text from PDF
    text = extract_text_from_pdf(pdf_bytes)
    if not text or len(text.strip()) < 40:
        raise ValueError("Could not extract readable text from PDF. Ensure the file is not an empty or scanned image.")

    # 2. Extract skills and features via AI
    ai_analysis = analyze_resume_with_ai(text)

    # 3. Create the 68-dimension ML vector
    feature_scores = ai_analysis.get("feature_scores", {})
    profile_vector = build_student_profile_vector(feature_scores)

    # 4. Feed into existing ML cosine recommendation engine
    recommendations = recommend_careers(profile_vector, top_n=top_n)

    return {
        "candidate_name": ai_analysis.get("name", "Applicant"),
        "summary": ai_analysis.get("candidate_summary", ""),
        "ats_score": ai_analysis.get("ats_score", 75),
        "skills_detected": ai_analysis.get("skills_found", []),
        "education": ai_analysis.get("education", "Higher Education"),
        "experience_level": ai_analysis.get("experience_level", "Entry-Level"),
        "improvement_tips": ai_analysis.get("suggested_improvements", []),
        "recommendations": recommendations
    }
