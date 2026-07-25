from flask import Flask, render_template, request, jsonify
import base64
import numpy as np
import cv2
import time
from services.detector import detect_emotion
from services.suggestions import get_wellness_suggestion

app = Flask(__name__)
app.config.from_pyfile('config.py')

@app.route('/')
def dashboard():
    return render_template('dashboard.html')

@app.route('/api/analyze', methods=['POST'])
def analyze():
    start_time = time.time()
    data = request.json
    if not data or 'image' not in data:
        return jsonify({"error": "No image provided"}), 400
    
    image_data = data['image']
    # Remove header if it's a data url
    if ',' in image_data:
        image_data = image_data.split(',')[1]
        
    try:
        decoded_data = base64.b64decode(image_data)
        np_data = np.frombuffer(decoded_data, np.uint8)
        img = cv2.imdecode(np_data, cv2.IMREAD_COLOR)
        
        if img is None:
            return jsonify({"error": "Invalid image format"}), 400
            
        result = detect_emotion(img)
        
        if result["face_detected"]:
            wellness = get_wellness_suggestion(result["emotion"])
            result["wellness"] = wellness
            
        result["processing_time_ms"] = round((time.time() - start_time) * 1000, 2)
        
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
