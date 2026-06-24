from flask import Flask, request, jsonify
from flask_cors import CORS
from services.prediction import predict_doctor
from services.ai_service import extract_symptoms
import datetime

app = Flask(__name__)
CORS(app)

# Mock database for user history
history = []

@app.route("/predict", methods=["POST"])
def predict():
    data = request.json
    user_input = data.get("message")
    
    if not user_input:
        return jsonify({"error": "No input provided"}), 400

    # Extract symptoms (currently placeholder, logic to be improved)
    symptoms = extract_symptoms(user_input)
    
    # Enhanced prediction
    doctor, conf, severity, sev_msg, reasoning, recommendations = predict_doctor(symptoms)
    
    result = {
        "symptoms": symptoms,
        "doctor": doctor,
        "confidence": conf,
        "severity": severity,
        "severity_message": sev_msg,
        "reasoning": reasoning,
        "recommendations": recommendations,
        "timestamp": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    }

    
    # Save to history
    history.append(result)
    
    return jsonify(result)

from services.report_service import generate_detailed_report

@app.route("/generate_report", methods=["POST"])
def get_detailed_report():
    data = request.json
    if not data:
        return jsonify({"error": "No data provided"}), 400
    
    report_content = generate_detailed_report(data)
    return jsonify({"report": report_content})

if __name__ == "__main__":
    app.run(debug=True, port=5000)
