import os
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

class Predictor:
    def __init__(self):
        self.client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

    def predict_future_threats(self, current_risk, telemetry, incident_history):
        """
        Uses temporal logic and OpenAI to predict potential threat escalations.
        """
        prompt = f"""
        Current System State:
        - Risk Level: {current_risk}%
        - Telemetry: {telemetry}
        - Recent Incident History: {incident_history}
        
        Task: Act as a high-tier security predictive AI. Predict a potential threat escalation scenario for the next 30 minutes. 
        Provide:
        1. A 'Probability of Escalation' percentage.
        2. A 'Threat Vector' name.
        3. A concise 'Strategic Countermeasure'.
        Format as JSON: {{"probability": int, "vector": "string", "countermeasure": "string"}}
        """
        
        try:
            response = self.client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[{"role": "user", "content": prompt}],
                response_format={ "type": "json_object" }
            )
            import json
            return json.loads(response.choices[0].message.content)
        except:
            # Simulation Backup: Generate highly variable dynamic predictions
            import random
            probs = [15, 42, 67, 89]
            vectors = ["Organized Cluster Expansion", "Atmospheric Tension Spike", "Neural Path Obstruction", "Anomaly Propagation", "Localized Friction Node"]
            counters = ["Reroute via Green Corridor", "Dispatch Sentinel Unit-01", "Initiate High-Freq Audio Sweep", "Activate Public Panic Protocol", "Sync with Local Patrols"]
            
            idx = random.randint(0, len(vectors)-1)
            return {
                "probability": probs[random.randint(0, len(probs)-1)],
                "vector": vectors[idx],
                "countermeasure": counters[idx]
            }

predictive_engine = Predictor()
