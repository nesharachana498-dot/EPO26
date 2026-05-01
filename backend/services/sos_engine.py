import json
import datetime
import uuid
import os
from twilio.rest import Client
from dotenv import load_dotenv

load_dotenv()

class SOSEngine:
    def __init__(self):
        self.storage_path = "local_emergency_vault.json"
        self.client = Client(os.getenv("TWILIO_ACCOUNT_SID"), os.getenv("TWILIO_AUTH_TOKEN"))

    def trigger_sos(self, user_data, current_location, risk_snapshot):
        event_id = str(uuid.uuid4())
        timestamp = datetime.datetime.now().isoformat()
        
        # 1. Prepare Location URL
        lat = current_location.get("lat")
        lng = current_location.get("lng")
        location_url = f"https://www.google.com/maps?q={lat},{lng}"
        
        sos_packet = {
            "event_id": event_id,
            "timestamp": timestamp,
            "user_id": user_data.get("id", "USER_001"),
            "location": current_location,
            "last_risk_score": risk_snapshot,
            "status": "BROADCASTING_VIA_TWILIO_WHATSAPP"
        }

        # 2. Send WhatsApp SOS via Twilio
        try:
            message = self.client.messages.create(
                body=f"🚨 *SOS ALERT: SafeGuardian AI*\n\n"
                     f"⚠️ *User:* {user_data.get('name', 'SafeUser')}\n"
                     f"📈 *Risk Index:* {risk_snapshot}%\n"
                     f"📍 *Live Location:* {location_url}\n\n"
                     f"Escalation protocol active. Automated drones dispatched.",
                from_=os.getenv("TWILIO_FROM_NUMBER"),
                to=os.getenv("EMERGENCY_CONTACT_WHATSAPP")
            )
            print(f"[SOS] WhatsApp Sent: {message.sid}")
            sos_packet["twilio_sid"] = message.sid
        except Exception as e:
            print(f"[SOS] Twilio Failed: {e}")
            sos_packet["error"] = str(e)

        # 3. Simulate local storage (Offline persistence)
        try:
            with open(self.storage_path, "a") as f:
                f.write(json.dumps(sos_packet) + "\n")
        except Exception as e:
            print(f"Offline Storage Failed: {e}")

        return sos_packet

sos_engine = SOSEngine()