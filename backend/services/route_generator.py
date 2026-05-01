import uuid
import random

class RouteGenerator:
    def get_routes(self, start_coord, end_coord):
        # Simulating pathfinding with adversarial randomness
        routes = []
        for i in range(3):
            risk = random.randint(10, 60)
            # Adversarial logic: Flag routes that are "too safe" but isolated
            is_anomaly = True if (risk < 20 and i == 2) else False 
            
            routes.append({
                "id": str(uuid.uuid4()),
                "name": f"Path {chr(65+i)}",
                "risk_score": risk,
                "is_anomaly": is_anomaly,
                "reasoning": "Standard Route" if not is_anomaly else "Suspiciously quiet corridor detected."
            })
        return routes

route_gen = RouteGenerator()