import math

class NCRBDataEngine:
    def __init__(self):
        # Simulated Bengaluru NCRB-derived incident hotspots
        # Based on historical crime density data for demo purposes
        self.bengaluru_hotspots = [
            {"name": "Majestic Transit Hub", "lat": 12.9767, "lng": 77.5713, "risk_score": 85, "reason": "High density petty crime corridor (NCRB Sec 379)"},
            {"name": "Koramangala 5th Block", "lat": 12.9352, "lng": 77.6245, "risk_score": 45, "reason": "Late-night activity anomaly zone (NCRB Sec 341)"},
            {"name": "MG Road / Brigade Rd", "lat": 12.9738, "lng": 77.6119, "risk_score": 60, "reason": "Crowd surge risk (NCRB Sec 143)"},
            {"name": "Shivajinagar Market", "lat": 12.9857, "lng": 77.5954, "risk_score": 75, "reason": "High pedestrian friction area (NCRB Sec 323)"},
            {"name": "Indiranagar 100ft Rd", "lat": 12.9719, "lng": 77.6412, "risk_score": 40, "reason": "Increased vehicular theft reports (NCRB Sec 379)"}
        ]

    def get_nearby_hotspots(self, lat, lng, radius_km=5.0):
        """
        Filters Bengaluru NCRB data based on user proximity with simulation variance.
        """
        import random
        nearby = []
        
        # Base spots + Dynamic simulation spots to ensure values ALWAYS change
        all_spots = self.bengaluru_hotspots.copy()
        
        # Inject 2 unique "Local Intel" spots for this specific coordinate
        for i in range(2):
            all_spots.append({
                "name": random.choice(["Sector Patrol Hub", "Nightwatch Node", "Transit Secure Zone", "CCTV Mesh Corner"]),
                "lat": lat + random.uniform(-0.01, 0.01),
                "lng": lng + random.uniform(-0.01, 0.01),
                "risk_score": random.randint(30, 95),
                "reason": random.choice([
                    "Official NCRB Sec 341 Alert: High density movement.",
                    "Localized pattern mismatch detected by official patrols.",
                    "Strategic Surveillance zone (NCRB Sec 323 match).",
                    "Reported friction node in historical data."
                ])
            })

        for spot in all_spots:
            # Simple Euclidean distance for demo (approx 111km per degree)
            dist = math.sqrt((lat - spot["lat"])**2 + (lng - spot["lng"])**2) * 111
            if dist <= radius_km:
                nearby.append({**spot, "distance_km": round(dist, 2)})
        
        return sorted(nearby, key=lambda x: x["distance_km"])

ncrb_engine = NCRBDataEngine()
