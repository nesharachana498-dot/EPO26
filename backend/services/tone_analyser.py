import os
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

class ToneAnalyzer:
    def __init__(self):
        self.client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

    def analyze_input(self, audio_pitch, speech_rate, walking_speed):
        # AI Logic: High pitch + Fast speech + Zero movement = Possible trap
        score = 0
        if audio_pitch > 80: score += 40
        if speech_rate > 150: score += 20
        if walking_speed > 7: score += 30
        
        status = "Normal"
        if score > 70: status = "CRITICAL_DISTRESS"
        elif score > 40: status = "ANXIETY_DETECTED"

        # OpenAI Dynamic Behavioral Analysis
        reasoning = "Steady behavioral metrics."
        try:
            prompt = f"Analyze metrics: Pitch={audio_pitch}, Speech Rate={speech_rate} wpm, Walking Speed={walking_speed} km/h. State={status}. Provide a concise security behavioral insight."
            response = self.client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[{"role": "user", "content": prompt}],
                max_tokens=60
            )
            reasoning = response.choices[0].message.content.strip()
        except:
            pass
        
        return {"score": score, "status": status, "reasoning": reasoning}

tone_analyzer = ToneAnalyzer()