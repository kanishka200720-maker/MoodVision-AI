import cv2
import numpy as np
import onnxruntime as ort
import os

# Emotion labels for FER+ model
EMOTION_LABELS = ['Neutral', 'Happiness', 'Surprise', 'Sadness', 'Anger', 'Disgust', 'Fear', 'Contempt']

MODEL_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'models', 'emotion-ferplus-8.onnx')

# Initialize ONNX session lazily
_ort_session = None

def get_ort_session():
    global _ort_session
    if _ort_session is None:
        if os.path.exists(MODEL_PATH):
            _ort_session = ort.InferenceSession(MODEL_PATH)
        else:
            raise FileNotFoundError(f"Model not found at {MODEL_PATH}")
    return _ort_session

# Initialize face detector
face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')

def detect_emotion(image):
    """
    Detects emotion from an image (numpy array or path).
    Returns a dictionary with emotion, confidence, and face_detected flag.
    """
    if isinstance(image, str):
        img = cv2.imread(image)
        if img is None:
            return {"emotion": "", "confidence": 0, "face_detected": False, "box": None}
    else:
        img = image

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    faces = face_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(48, 48))

    if len(faces) == 0:
        return {"emotion": "", "confidence": 0, "face_detected": False, "box": None}

    # Take the largest face
    faces = sorted(faces, key=lambda f: f[2]*f[3], reverse=True)
    x, y, w, h = faces[0]
    face_roi = gray[y:y+h, x:x+w]

    # Preprocess for FER+ ONNX model
    # The model expects input shape (1, 1, 64, 64) with float32
    resized = cv2.resize(face_roi, (64, 64))
    img_data = np.array(resized, dtype=np.float32)
    img_data = np.expand_dims(img_data, axis=0) # Add channel dim (1, 64, 64)
    img_data = np.expand_dims(img_data, axis=0) # Add batch dim (1, 1, 64, 64)
    
    # Execute inference
    session = get_ort_session()
    input_name = session.get_inputs()[0].name
    ort_inputs = {input_name: img_data}
    ort_outs = session.run(None, ort_inputs)
    
    # Calculate probabilities using softmax
    scores = ort_outs[0][0]
    exp_scores = np.exp(scores - np.max(scores))
    probs = exp_scores / exp_scores.sum()

    max_idx = np.argmax(probs)
    predicted_emotion = EMOTION_LABELS[max_idx]
    confidence = float(probs[max_idx])

    return {
        "emotion": predicted_emotion,
        "confidence": round(confidence * 100, 2),
        "face_detected": True,
        "box": [int(x), int(y), int(w), int(h)]
    }
