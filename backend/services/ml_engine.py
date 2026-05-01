import numpy as np
import os
from sklearn.ensemble import RandomForestClassifier, IsolationForest
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

class MLEngine:
    def __init__(self):
        # 1. Voice Stress Model (Random Forest)
        self.voice_model = RandomForestClassifier(n_estimators=50, random_state=42)
        self.client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
        
        # Normal Voice: Max amplitude is low-med (<150)
        X_voice_normal = np.random.normal(loc=[20, 80, 120], scale=[5, 20, 10], size=(200, 3))
        y_voice_normal = np.zeros(200) # 0 = Normal
        
        # Distress Voice: Amplitude is extremely high (200-255), pitch variance is huge
        X_voice_distress = np.random.normal(loc=[100, 240, 200], scale=[10, 10, 30], size=(100, 3))
        y_voice_distress = np.ones(100) # 1 = Distress
        
        X_voice = np.vstack([X_voice_normal, X_voice_distress])
        y_voice = np.concatenate([y_voice_normal, y_voice_distress])
        self.voice_model.fit(X_voice, y_voice)
        
        # 2. Shake Detection Model (Isolation Forest)
        self.shake_model = IsolationForest(contamination=0.01, random_state=42)
        
        # Normal Movement
        X_shake_normal = np.random.normal(loc=[12, 5, 500], scale=[3, 2, 100], size=(500, 3))
        self.shake_model.fit(X_shake_normal)
        
        print("[AI] Refined ML Engine Initialized with OpenAI reasoning support.")

    def analyze_voice(self, pitch_var, amp_spike, speech_rate):
        features = np.array([[pitch_var, amp_spike, speech_rate]])
        prediction = self.voice_model.predict(features)[0]
        confidence = np.max(self.voice_model.predict_proba(features))
        
        status = "CRITICAL_DISTRESS" if prediction == 1 else "Normal"
        
        # OpenAI Dynamic Reasoning for Voice Analysis
        reasoning = "Normal patterns detected."
        try:
            prompt = f"Analyze these audio features: Pitch Variance: {pitch_var}, Amplitude Spike: {amp_spike}, Speech Rate: {speech_rate}. Prediction: {status}. Provide a 1-sentence expert security analysis of the person's emotional state."
            response = self.client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[{"role": "user", "content": prompt}],
                max_tokens=60
            )
            reasoning = response.choices[0].message.content.strip()
        except:
            pass

        return {
            "prediction": int(prediction),
            "status": status,
            "confidence": round(float(confidence), 2),
            "reasoning": reasoning,
            "features": {"pitch_variance": pitch_var, "amplitude": amp_spike, "rate": speech_rate}
        }

    def detect_shake(self, max_accel, accel_var, duration):
        features = np.array([[max_accel, accel_var, duration]])
        prediction = self.shake_model.predict(features)[0]
        
        score = float(self.shake_model.decision_function(features)[0])
        is_anomaly = prediction == -1
        
        status = "PANIC_SHAKE_DETECTED" if is_anomaly else "Normal_Movement"
        
        return {
            "is_anomaly": bool(is_anomaly),
            "status": status,
            "anomaly_score": round(score, 3),
            "features": {"max_accel": max_accel, "variance": accel_var, "duration": duration}
        }

ml_engine = MLEngine()
