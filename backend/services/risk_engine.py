import os
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

class RiskEngine:
    def __init__(self):
        self.client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

    def calculate_score(self, data):
        # Weights
        W_TIME = 0.25
        W_LOC = 0.30
        W_SPEED = 0.20
        W_AUDIO = 0.25

        # Normalize Time (Night = Higher Risk)
        time_score = 100 if (data.time_of_day < 5 or data.time_of_day > 22) else 30
        
        # Normalize Location
        loc_map = {"industrial": 90, "residential": 40, "commercial": 20, "park": 70}
        loc_score = loc_map.get(data.location_type.lower(), 50)

        # Movement Anomaly (Speed 0 while heart rate high = potential struggle)
        speed_score = 100 if (data.speed < 1 and data.heart_rate > 100) else 20
        
        # Audio (Sudden high DB)
        audio_score = min(data.audio_db, 100)

        total_risk = (time_score * W_TIME) + (loc_score * W_LOC) + \
                     (speed_score * W_SPEED) + (audio_score * W_AUDIO)
        
        score = round(total_risk, 2)
        
        # OpenAI Reasoning
        reasoning = "Calculated via heuristic analysis."
        try:
            prompt = f"Risk Score: {score}/100. Context: Time={data.time_of_day}:00, Location={data.location_type}, Speed={data.speed}km/h, Heart Rate={data.heart_rate}, Noise={data.audio_db}dB. Give a brief security justification for this risk level."
            response = self.client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[{"role": "user", "content": prompt}],
                max_tokens=60
            )
            reasoning = response.choices[0].message.content.strip()
        except:
            pass

        return {"risk_score": score, "status": "Critical" if score > 70 else "Safe", "reasoning": reasoning}

risk_engine = RiskEngine()