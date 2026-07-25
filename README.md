# MoodVision AI – Smart Emotion Detection & Wellness Assistant

MoodVision AI is a professional web application that leverages Computer Vision and Deep Learning (ONNX Runtime) to detect human emotions from webcam streams or uploaded images in real-time. It goes beyond simple detection by acting as a Wellness Assistant, providing personalized tips, motivational quotes, and actionable suggestions based on your current mood.

## Features

- **Real-Time Webcam Detection**: Streams video securely via WebRTC to capture and analyze emotions on the fly.
- **Image Upload Support**: Drag-and-drop or select images for rapid offline analysis.
- **AI Emotion Analysis**: Utilizes a robust FER+ ONNX model and OpenCV to identify 8 distinct emotional states with high accuracy.
- **Wellness Assistant**: Provides tailored quotes and suggestions (e.g., breathing exercises for stress, happy activities for sadness) based on your mood.
- **Interactive Dashboard**: Premium UI featuring glassmorphism, responsive grids, and smooth animations.
- **Dark/Light Mode**: Toggleable themes saved directly to your local preferences.
- **History & Analytics**: Tracks your recent emotional states locally and visualizes them using dynamic Chart.js doughnut charts.
- **Edge Performance**: Compresses images on the client-side via HTML5 Canvas before uploading to ensure lighting-fast API responses.

## Folder Structure

```text
MoodVision_AI/
├── app.py                   # Main Flask application and API routes
├── config.py                # Application configuration settings
├── requirements.txt         # Python dependencies
├── README.md                # Project documentation
├── gunicorn.conf.py         # Production server configuration
├── .gitignore               # Git ignored files
│
├── models/
│   └── emotion-ferplus-8.onnx # Pre-trained FER+ emotion detection model
│
├── services/
│   ├── detector.py          # OpenCV Face Detection and ONNX Inference logic
│   ├── preprocess.py        # Placeholder for extended preprocessing
│   ├── suggestions.py       # Wellness Assistant logic and mappings
│   └── utils.py             # General utility functions
│
├── templates/
│   ├── base.html            # Main HTML wrapper (Sidebar, Navigation, Themes)
│   └── dashboard.html       # Primary UI for camera, upload, and analytics
│
├── static/
│   ├── css/
│   │   └── style.css        # Premium styling, animations, and dark mode
│   ├── js/
│   │   ├── app.js           # Core UI logic, API calls, Chart.js, and Toasts
│   │   └── camera.js        # WebRTC camera handling (merged into app.js in Phase 5)
│   └── images/              # Static image assets
│
├── uploads/                 # Temporary storage for uploads (if needed)
└── tests/                   # Automated backend testing scripts
```

## Requirements

Ensure you have Python 3.8+ installed. The project relies on the following major packages:
- `Flask` (Web framework)
- `opencv-python` (Face detection and image manipulation)
- `onnxruntime` (High-performance inference engine for FER+ model)
- `numpy` & `Pillow` (Data processing)

## Installation Steps

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yourusername/MoodVision_AI.git
   cd MoodVision_AI
   ```

2. **Create a virtual environment (optional but recommended):**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows use: venv\Scripts\activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Download the Model:**
   The application requires the FER+ ONNX model. Place `emotion-ferplus-8.onnx` inside the `models/` directory.

## Usage Instructions

1. Start the Flask development server:
   ```bash
   python app.py
   ```
2. Open your web browser and navigate to `http://localhost:5000`.
3. Allow camera permissions to use the live webcam feature, or drag and drop an image into the upload card.
4. Click **Analyze Emotion** to receive real-time feedback and wellness tips!

## Deployment on Render

This project is fully optimized for deployment on Render using Gunicorn.

1. Push your code to a GitHub repository.
2. Log into [Render](https://render.com/) and create a new **Web Service**.
3. Connect your repository.
4. Set the build command:
   ```bash
   pip install -r requirements.txt
   ```
5. Set the start command:
   ```bash
   gunicorn -c gunicorn.conf.py app:app
   ```
6. Deploy and enjoy your live AI application!

## Screenshots

*(Placeholder for UI screenshots: Add your images to the repository and link them here)*
- Dashboard Overview
- Analysis Result with Wellness Tips
- Dark Mode / Light Mode
- Chart.js Analytics Panel

## Future Enhancements
- Integration with external calendar or journaling APIs.
- Multi-face analysis for group photos.
- Tracking mood trends over weeks/months using a persistent database (PostgreSQL).
- Real-time video stream processing via WebSockets instead of static frame captures.
