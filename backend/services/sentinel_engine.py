import random
import os
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

class SentinelEngine:
    def __init__(self):
        self.client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

    def simulate_drone_dispatch(self, lat, lng, reason):
        """
        Simulates an autonomous drone patrol deployment.
        """
        drone_ids = [f"DRONE-0{i}" for i in range(1, 4)]
        
        # AI reasoning for the specific drone tactic
        tactic = "High-altitude surveillance"
        try:
            prompt = f"Target Location: {lat}, {lng}. Trigger: {reason}. Describe a brief (1-sentence) autonomous drone response tactic."
            response = self.client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[{"role": "user", "content": prompt}],
                max_tokens=50
            )
            tactic = response.choices[0].message.content.strip()
        except: pass

        return {
            "status": "DEPLOYED",
            "active_units": drone_ids,
            "eta_ms": random.randint(120, 300),
            "mission_protocol": tactic,
            "coordinates": {"lat": lat + 0.002, "lng": lng + 0.002}
        }

sentinel_engine = SentinelEngine()
