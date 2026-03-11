from flask import Flask, request, jsonify
from flask_cors import CORS
import random
import time

app = Flask(__name__)
# Enable CORS so our frontend index.html can call the API
CORS(app)

@app.route('/api/analyze', methods=['POST'])
def analyze_market_data():
    """
    Simulates real-time market data analysis.
    Expects JSON: { dataPoint1: "...", dataPoint2: "..." }
    """
    try:
        data = request.get_json()
        dp1 = data.get('dataPoint1', 'Data Point 1')
        dp2 = data.get('dataPoint2', 'Data Point 2')

        # Simulate API delay for realism
        time.sleep(1.5)

        # Generate mock time-series data for the last 6 months
        months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]
        
        # Random growth trajectories
        base1 = random.randint(100, 500)
        base2 = random.randint(100, 500)
        
        data1 = []
        data2 = []
        
        for i in range(6):
            # Add some randomness to the trend
            base1 = base1 + random.randint(-20, 80)
            base2 = base2 + random.randint(-20, 80)
            
            data1.append(max(0, base1))  # Ensure no negative values
            data2.append(max(0, base2))
            
        # Calculate summary metrics
        growth1 = round(((data1[-1] - data1[0]) / (data1[0] or 1)) * 100, 1)
        growth2 = round(((data2[-1] - data2[0]) / (data2[0] or 1)) * 100, 1)

        response = {
            "status": "success",
            "labels": months,
            "datasets": [
                {
                    "label": dp1,
                    "data": data1,
                    "growth": growth1
                },
                {
                    "label": dp2,
                    "data": data2,
                    "growth": growth2
                }
            ],
            "insights": {
                "winner": dp1 if growth1 > growth2 else dp2,
                "winner_growth": max(growth1, growth2),
                "summary": f"{dp1 if growth1 > growth2 else dp2} is showing stronger growth trends over the last 6 months."
            }
        }
        
        return jsonify(response)

    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 400

if __name__ == '__main__':
    # Run the server on available port (5000 is default)
    print("Starting SmartInsights Analysis Engine...")
    app.run(debug=True, port=5000)
