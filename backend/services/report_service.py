import os
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

def generate_detailed_report(data):
    """
    Generates a 500-word comprehensive clinical assessment using GPT-4o-mini.
    """
    doctor = data.get("doctor")
    symptoms = data.get("symptoms")
    confidence = data.get("confidence")
    severity = data.get("severity")
    location = "Nashik City"

    prompt = f"""
    You are a senior clinical consultant at AuraHealth AI.
    Generate a professional, detailed medical intelligence report for a patient with the following data:
    
    SPECIALIST MATCH: {doctor} ({confidence}% Match)
    SYMPTOMS REPORTED: {symptoms}
    TRIAGE SEVERITY: {severity}
    LOCATION: {location}
    
    The report MUST include:
    1. Clinical Impression: A summary of why the specialist was chosen.
    2. Differential Nuances: Why other similar specialties were not prioritized.
    3. Nashik Specific Care: Mention seeking care at reputed multispeciality hospitals in Nashik (e.g., Apollo, Sahyadri, or Wockhardt if relevant).
    4. 24-Hour Roadmap: Specific precautions (dietary, physical) for the next 24 hours.
    5. Emergency Protocol: Red-flag symptoms that require immediate ER admission in Nashik.
    
    Use a professional, calm, and clinical tone. Format with clear headers.
    """

    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "You are a specialized medical report generator. Your goal is to provide deep clinical insights while maintaining safety boundaries (no definitive diagnosis)."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7,
            max_tokens=600
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        print(f"Report Error: {e}")
        return "Critical system error: Failed to generate detailed clinical report. Please consult your specialist manually."
