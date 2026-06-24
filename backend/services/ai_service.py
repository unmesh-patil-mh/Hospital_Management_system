import os
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

def extract_symptoms(text):
    """
    Uses OpenAI GPT-4o-mini to perform high-fidelity Clinical Entity Extraction.
    """
    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "You are a specialized medical NLP assistant. From the user's natural language description, extract a comma-separated list of symptoms only. Do not provide diagnosis. If no symptoms found, return 'No symptoms found'."},
                {"role": "user", "content": f"Extract symptoms from: {text}"}
            ],
            temperature=0,
            max_tokens=60
        )
        extracted = response.choices[0].message.content.strip()
        return extracted
    except Exception as e:
        print(f"OpenAI Error: {e}")
        # Rule-based fallback
        SYMPTOM_DB = ["chest pain", "headache", "dizziness", "fever", "cough", "breathing difficulty"]
        text_lower = text.lower()
        extracted = [s for s in SYMPTOM_DB if s in text_lower]
        return ", ".join(extracted) if extracted else text[:50]
