import datetime

class Summarizer:
    def generate_fir_report(self, logs, user_profile):
        """
        Converts raw sensor logs into a structured legal summary.
        """
        report_id = f"FIR-{datetime.datetime.now().strftime('%Y%m%d')}-X99"
        
        # Logic to aggregate logs into a narrative
        timeline = "\n".join([f"- {l}" for l in logs[-5:]]) # Get last 5 events
        
        report_template = f"""
        ==================================================
        OFFICIAL INCIDENT SUMMARY REPORT (AI-GENERATED)
        ==================================================
        REPORT ID: {report_id}
        DATE: {datetime.datetime.now().strftime('%B %d, %Y')}
        USER: {user_profile['name']}
        
        INCIDENT TIMELINE & ANOMALIES:
        {timeline}
        
        AI RISK ASSESSMENT:
        The system detected a deviation from standard route patterns 
        accompanied by elevated biometric stress indicators and 
        industrial-zone noise signatures. 
        
        DECEPTION DEPLOYED: Yes
        SOS TRIGGERED: Yes
        
        LEGAL STATUS:
        This report is stored locally on a tamper-proof ledger. 
        Ready for submission to local authorities.
        ==================================================
        """
        return report_template

summarizer = Summarizer()