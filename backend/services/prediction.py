import pickle
import re
import os
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

# Load model and vectorizer
try:
    model = pickle.load(open("model/model.pkl", "rb"))
    vectorizer = pickle.load(open("model/vectorizer.pkl", "rb"))
except FileNotFoundError:
    model = None
    vectorizer = None

# Red flag keywords for severity detection
RED_FLAGS = [
    "chest pain", "breathing difficulty", "numbness", "severe bleeding",
    "unconscious", "stroke", "heart attack", "vision loss", "seizure"
]

YELLOW_FLAGS = [
    "fever", "persistent cough", "moderate pain", "dizziness", "nausea"
]

def analyze_severity(symptoms):
    symptoms_lower = symptoms.lower()
    
    for flag in RED_FLAGS:
        if flag in symptoms_lower:
            return "Critical", "Emergency detected! Please seek immediate medical attention or call emergency services."
            
    for flag in YELLOW_FLAGS:
        if flag in symptoms_lower:
            return "Urgent", "Symptoms require prompt medical evaluation within 24-48 hours."
            
    return "Routine", "Standard medical consultation is recommended."

def get_enhanced_insights(doctor, symptoms, confidence, severity):
    """
    Uses OpenAI to generate clinical reasoning and smart recommendations.
    """
    try:
        prompt = f"""
        Specialist Predicted: {doctor}
        Symptoms: {symptoms}
        Confidence: {confidence}%
        Severity: {severity}
        
        Provide:
        1. Reasoning: Why this specialist was chosen (1 line).
        2. Recommendations: 2-3 short 'Next Steps' for the patient (bullet points).
        Include a warning if the severity is Critical.
        """
        
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "You are a professional medical triage advisor. Provide concise, clinical reasoning and actionable pre-consultation recommendations. No medical diagnosis."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7,
            max_tokens=200
        )
        content = response.choices[0].message.content.split("\n")
        reasoning = next((line for line in content if "Reasoning" in line), f"Indicative symptoms correlate with {doctor}'s domain.")
        recommendations = "\n".join([line for line in content if line.strip().startswith("-") or line.strip().startswith("1.") or line.strip().startswith("2.")])
        
        return reasoning.replace("Reasoning:", "").strip(), recommendations.strip()
    except Exception as e:
        print(f"Insight Error: {e}")
        return f"Pattern match for {doctor}.", "Consult a specialist soon. Monitor symptoms."

def predict_doctor(symptoms):
    if not model or not vectorizer:
        return "General Physician", 50.0, "Routine", "No model found. Defaulting to GP.", "Standard Match", "Consult a General Physician for evaluation."

    vec = vectorizer.transform([symptoms])
    prediction = model.predict(vec)[0]
    confidence = max(model.predict_proba(vec)[0])
    
    severity, severity_msg = analyze_severity(symptoms)
    reasoning, recommendations = get_enhanced_insights(prediction, symptoms, round(confidence * 100, 2), severity)

    return prediction, round(confidence * 100, 2), severity, severity_msg, reasoning, recommendations
