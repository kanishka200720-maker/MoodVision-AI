import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from services.detector import detect_emotion
import json

if __name__ == "__main__":
    test_image_path = os.path.join(os.path.dirname(__file__), 'test_face.jpg')
    result = detect_emotion(test_image_path)
    print(json.dumps(result, indent=4))
