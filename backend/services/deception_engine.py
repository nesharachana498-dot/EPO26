import random
import pyttsx3
import threading
import os
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

class DeceptionEngine:
    def __init__(self):
        self.engine = pyttsx3.init()
        # Set a feminine or masculine voice based on context
        voices = self.engine.getProperty('voices')
        self.engine.setProperty('voice', voices[0].id) 
        self.client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

    def generate_script(self, threat_level, context, profile):
        try:
            prompt = f"Generate a short, realistic 1-sentence audio script for a '{threat_level}' threat level situation. Context: {context}. User Profile: {profile}. If the threat is high, simulate an authority or emergency dispatch. If low, make it a casual check-in. Make it sound extremely natural and conversational, as if spoken quickly on a phone call. Include filler words like 'uhm' or 'yeah' occasionally."
            
            response = self.client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": "You are generating a realistic, brief voice script to deter a potential threat or reassure the user. Respond only with the exact text to be spoken."},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=60,
                temperature=0.7
            )
            return response.choices[0].message.content.strip()
        except Exception as e:
            print(f"OpenAI API Error: {e}")
            # Fallback to hardcoded phrases
            intents = {
                "low": ["checking_in"],
                "medium": ["arrival_imminent"],
                "high": ["authority_simulation"]
            }
            
            lexicon = {
                "checking_in": ["I'm just passing the corner.", "Almost there, see you in five.", "Yeah, I'm on the main road now."],
                "authority_simulation": ["Unit 14, I have visual on the target.", "Dispatch, confirming location at " + context, "Copy that, backup is 2 minutes out."],
                "arrival_imminent": ["Hey, I see your car!", "I'm right outside the building.", "Wait for me at the entrance."]
            }

            intent = random.choice(intents.get(threat_level, ["checking_in"]))
            phrase = random.choice(lexicon.get(intent, lexicon["checking_in"]))
            
            fillers = ["Uhm, ", "Actually, ", "Yeah, "]
            if random.random() > 0.7:
                phrase = random.choice(fillers) + phrase
                
            return phrase

    def speak(self, text):
        # Run in thread to prevent blocking FastAPI
        def _speak():
            engine = pyttsx3.init()
            engine.say(text)
            engine.runAndWait()
        threading.Thread(target=_speak).start()

deception_engine = DeceptionEngine()