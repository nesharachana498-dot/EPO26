import os
import pyttsx3
import threading

class AudioEngine:
    def __init__(self):
        # pyttsx3 can be finicky on some systems, so we wrap it carefully
        self.enabled = True
        try:
            self.engine = pyttsx3.init()
            # Set properties for a 'Neural AI' voice feel
            self.engine.setProperty('rate', 160)
            self.engine.setProperty('volume', 0.9)
        except Exception as e:
            print(f"[WARN] AudioEngine failed to initialize: {e}")
            self.enabled = False

    def speak(self, text):
        """
        Speaks text in a separate thread to avoid blocking the API.
        """
        if not self.enabled:
            return
            
        def _speak():
            try:
                # Re-init in thread if needed (COM requirement on Windows)
                engine = pyttsx3.init()
                engine.setProperty('rate', 160)
                engine.say(text)
                engine.runAndWait()
            except: pass
            
        threading.Thread(target=_speak, daemon=True).start()

audio_engine = AudioEngine()
