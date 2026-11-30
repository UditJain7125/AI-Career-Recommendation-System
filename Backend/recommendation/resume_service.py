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
You are an expert ATS resume analyst and O*NET occupational profiler.
Analyze the resume carefully and return ONLY a valid JSON object — no extra text.

Schema to follow exactly:
{
  "name": "Candidate Name or Unknown",
  "candidate_summary": "1-2 sentence professional profile",
  "ats_score": 85,
  "skills_found": ["Skill1", "Skill2"],
  "education": "Highest degree / institution",
  "experience_level": "Entry / Mid / Senior",
  "suggested_improvements": ["Tip1", "Tip2", "Tip3"],
  "feature_scores": {
    "skill_active_learning": 0.0,
    "skill_active_listening": 0.0,
    "skill_critical_thinking": 0.0,
    "skill_learning_strategies": 0.0,
    "skill_mathematics": 0.0,
    "skill_monitoring": 0.0,
    "skill_reading_comprehension": 0.0,
    "skill_science": 0.0,
    "skill_speaking": 0.0,
    "skill_writing": 0.0,
    "ability_arm_hand_steadiness": 0.0,
    "ability_auditory_attention": 0.0,
    "ability_category_flexibility": 0.0,
    "ability_control_precision": 0.0,
    "ability_deductive_reasoning": 0.0,
    "ability_depth_perception": 0.0,
    "ability_dynamic_flexibility": 0.0,
    "ability_dynamic_strength": 0.0,
    "ability_explosive_strength": 0.0,
    "ability_extent_flexibility": 0.0,
    "ability_far_vision": 0.0,
    "ability_finger_dexterity": 0.0,
    "ability_flexibility_of_closure": 0.0,
    "ability_fluency_of_ideas": 0.0,
    "ability_glare_sensitivity": 0.0,
    "ability_gross_body_coordination": 0.0,
    "ability_gross_body_equilibrium": 0.0,
    "ability_hearing_sensitivity": 0.0,
    "ability_inductive_reasoning": 0.0,
    "ability_information_ordering": 0.0,
    "ability_manual_dexterity": 0.0,
    "ability_mathematical_reasoning": 0.0,
    "ability_memorization": 0.0,
    "ability_multilimb_coordination": 0.0,
    "ability_near_vision": 0.0,
    "ability_night_vision": 0.0,
    "ability_number_facility": 0.0,
    "ability_oral_comprehension": 0.0,
    "ability_oral_expression": 0.0,
    "ability_originality": 0.0,
    "ability_perceptual_speed": 0.0,
    "ability_peripheral_vision": 0.0,
    "ability_problem_sensitivity": 0.0,
    "ability_rate_control": 0.0,
    "ability_reaction_time": 0.0,
    "ability_response_orientation": 0.0,
    "ability_selective_attention": 0.0,
    "ability_sound_localization": 0.0,
    "ability_spatial_orientation": 0.0,
    "ability_speech_clarity": 0.0,
    "ability_speech_recognition": 0.0,
    "ability_speed_of_closure": 0.0,
    "ability_speed_of_limb_movement": 0.0,
    "ability_stamina": 0.0,
    "ability_static_strength": 0.0,
    "ability_time_sharing": 0.0,
    "ability_trunk_strength": 0.0,
    "ability_visual_color_discrimination": 0.0,
    "ability_visualization": 0.0,
    "ability_wrist_finger_speed": 0.0,
    "ability_written_comprehension": 0.0,
    "ability_written_expression": 0.0,
    "interest_artistic": 0.0,
    "interest_conventional": 0.0,
    "interest_enterprising": 0.0,
    "interest_investigative": 0.0,
    "interest_realistic": 0.0,
    "interest_social": 0.0
  }
}

CRITICAL SCORING RULES — score all 68 feature_scores from 1.0 (very low) to 5.0 (very high):

SKILLS (how strongly does the resume show each skill?):
- skill_active_learning: eagerness to learn new tools/tech
- skill_active_listening: teamwork, stakeholder communication
- skill_critical_thinking: debugging, problem analysis, design decisions
- skill_learning_strategies: self-teaching, online courses, certifications
- skill_mathematics: math in CS, algorithms, data science
- skill_monitoring: code review, testing, CI/CD pipelines
- skill_reading_comprehension: documentation, research papers
- skill_science: scientific methods, research projects, ML/AI
- skill_speaking: presentations, demos, talks
- skill_writing: technical writing, documentation, blogs

PHYSICAL/COGNITIVE ABILITIES (score based on what their career domain actually requires):
- ability_deductive_reasoning / ability_inductive_reasoning: logic, programming, analysis
- ability_information_ordering: data structures, process design
- ability_mathematical_reasoning / ability_number_facility: math-heavy work
- ability_fluency_of_ideas / ability_originality: creative design, innovation
- ability_problem_sensitivity: bug detection, QA, security
- ability_memorization: system design knowledge retention
- ability_visualization: UI/UX, architecture diagrams
- ability_written_comprehension / ability_written_expression: documentation quality
- ability_oral_comprehension / ability_oral_expression: communication quality
- ability_selective_attention / ability_perceptual_speed: attention to detail, code review
- ability_category_flexibility: switching between tech stacks
- ability_time_sharing: multitasking, handling multiple projects
- ability_near_vision: detailed screen work (high for all tech workers)
- ability_speed_of_closure / ability_flexibility_of_closure: pattern recognition in code/data

Physical abilities (set LOW for desk/knowledge workers, HIGH only if resume shows physical work):
- ability_stamina, ability_static_strength, ability_dynamic_strength,
  ability_explosive_strength, ability_trunk_strength: score 1.0–2.0 for software/office workers
- ability_arm_hand_steadiness, ability_control_precision, ability_manual_dexterity,
  ability_wrist_finger_speed: moderate (2.5–3.5) for keyboard-intensive roles
- ability_gross_body_coordination, ability_gross_body_equilibrium,
  ability_multilimb_coordination, ability_dynamic_flexibility, ability_extent_flexibility,
  ability_reaction_time, ability_rate_control, ability_response_orientation: 1.0–2.0 for desk workers
- ability_far_vision, ability_night_vision, ability_peripheral_vision,
  ability_depth_perception, ability_spatial_orientation, ability_glare_sensitivity,
  ability_sound_localization, ability_hearing_sensitivity, ability_auditory_attention: 2.0–3.0 neutral
- ability_speed_of_limb_movement: 1.5 for desk workers

INTERESTS (Holland RIASEC model):
- interest_realistic: working with physical tools/machines/outdoors
- interest_investigative: research, data, algorithms, science (HIGH for CS/data roles)
- interest_artistic: design, creativity, expression
- interest_conventional: data entry, administration, following procedures
- interest_enterprising: leadership, sales, entrepreneurship
- interest_social: teaching, helping people, teamwork

A SOFTWARE ENGINEER profile should look like:
  High: critical_thinking (4.5), deductive_reasoning (4.5), inductive_reasoning (4.3),
        mathematical_reasoning (4.0), problem_sensitivity (4.5), information_ordering (4.3),
        visualization (4.0), written_comprehension (4.0), interest_investigative (4.5)
  Low: stamina (1.5), static_strength (1.2), dynamic_strength (1.2), explosive_strength (1.0),
       gross_body_coordination (1.5), interest_realistic (1.5)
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
    The LLM now scores all 68 dimensions directly. This function maps them in correct order
    with safe fallbacks for any missing keys.
    """
    # Safe neutral defaults for any dimension the LLM might have missed
    PHYSICAL_DEFAULT = 1.5   # desk workers don't need high physical scores
    COGNITIVE_DEFAULT = 3.0  # neutral cognitive baseline
    SENSORY_DEFAULT   = 2.5  # neutral sensory baseline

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
        if col in ai_scores and float(ai_scores[col]) > 0:
            score = float(ai_scores[col])
        elif col in PHYSICAL_COLS:
            score = PHYSICAL_DEFAULT
        elif col in SENSORY_COLS:
            score = SENSORY_DEFAULT
        else:
            score = COGNITIVE_DEFAULT

        profile.append(max(1.0, min(5.0, score)))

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
