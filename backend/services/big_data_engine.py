import pandas as pd
import numpy as np
import random
import os

class GlobalBigDataEngine:
    def __init__(self):
        self.data_path = "backend/data/global_crime_large.parquet"
        self._initialize_synthetic_large_data()

    def _initialize_synthetic_large_data(self):
        """
        Creates a high-fidelity 10,000+ record dataset with the 5 dimensions:
        Spatial, Temporal, Classification, Environmental, and Sentiment.
        """
        if not os.path.exists("backend/data"):
            os.makedirs("backend/data")
            
        # We RE-GENERATE on every server restart for the "Simulation" requirement
        print("[AI] Initializing High-Fidelity Simulation Dataset (10,000+ records)...")
        
        # 1. BASE GLOBAL DATA (9,000 records)
        data_base = {
            'id': range(9000),
            'lat': np.random.uniform(12.7, 13.2, 9000),
            'lng': np.random.uniform(77.3, 77.9, 9000),
            'intensity': np.random.uniform(10, 40, 9000),
            'type': np.random.choice(['Theft', 'Vandalism', 'Nuisance'], 9000),
            'location_type': np.random.choice(['Street', 'Park', 'ATM', 'Bus Stop'], 9000),
            'lighting': np.random.choice(['Good', 'Dim', 'Poor'], 9000),
            'cctv': np.random.choice([True, False], 9000),
            'sentiment_score': np.random.uniform(0.4, 0.8, 9000), # Higher is calmer
            'timestamp': pd.date_range(start='2026-01-01', periods=9000, freq='h')
        }
        
        # 2. LOCALIZED DEMO CLUSTERS (1,000 records near user)
        # These are much higher intensity and lower sentiment for demo impact
        data_demo = {
            'id': range(9000, 10000),
            'lat': np.random.uniform(12.96, 12.98, 1000),
            'lng': np.random.uniform(77.58, 77.61, 1000),
            'intensity': np.random.uniform(70, 100, 1000),
            'type': np.random.choice(['Assault', 'Critical Distress', 'Armed Robbery'], 1000),
            'location_type': np.random.choice(['Dark Alley', 'Metro Underpass', 'Isolated Plot'], 1000),
            'lighting': np.random.choice(['Poor', 'None'], 1000),
            'cctv': np.random.choice([False], 1000),
            'sentiment_score': np.random.uniform(0.1, 0.3, 1000), # High Panic
            'timestamp': pd.date_range(start='2026-05-01', periods=1000, freq='min')
        }
        
        df = pd.concat([pd.DataFrame(data_base), pd.DataFrame(data_demo)])
        df.to_parquet(self.data_path)
        print(f"[AI] Simulation Dataset Ready. Path: {self.data_path}")

    def query_risk_clusters(self, lat, lng, radius=0.04):
        """
        Performs a multi-dimensional spatial query on the 10,000 record ledger.
        """
        if not os.path.exists(self.data_path):
            self._initialize_synthetic_large_data()
            
        df = pd.read_parquet(self.data_path)
        mask = (np.abs(df['lat'] - lat) < radius) & (np.abs(df['lng'] - lng) < radius)
        clusters = df[mask]
        
        if len(clusters) == 0:
            return {
                "status": "CLEAR", 
                "record_count": 0, 
                "avg_intensity": 0, 
                "sentiment": "STABLE", 
                "lighting_score": "OPTIMAL"
            }
            
        stats = clusters['type'].value_counts().to_dict()
        avg_intensity = clusters['intensity'].mean()
        avg_sentiment = clusters['sentiment_score'].mean()
        lighting_stats = clusters['lighting'].value_counts().to_dict()
        
        # AI Logic: Sentiment & Threat Level
        if avg_sentiment < 0.35:
            sentiment = "HIGH_PANIC"
            status_desc = "NEURAL MESH DETECTING COLLECTIVE DISTRESS VECTORS"
        elif avg_sentiment < 0.6:
            sentiment = "ALERT"
            status_desc = "ANOMALOUS ACTIVITY CLUSTER DETECTED"
        else:
            sentiment = "STABLE"
            status_desc = "SECTOR SENTIMENT WITHIN NORMALIZED PARAMETERS"
            
        return {
            "status": "CRITICAL_SECTOR" if avg_intensity > 65 else "MONITORED_ZONE",
            "record_count": len(clusters),
            "avg_intensity": round(avg_intensity, 2),
            "sentiment": sentiment,
            "sentiment_desc": status_desc,
            "lighting_score": lighting_stats,
            "breakdown": stats,
            "representative_hotspots": clusters.sample(min(3, len(clusters))).to_dict('records')
        }

big_data_engine = GlobalBigDataEngine()
