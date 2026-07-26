<div align="center">
  <img src="https://img.shields.io/badge/AI-Powered-6366f1?style=for-the-badge&logo=openai&logoColor=white" />
  <img src="https://img.shields.io/badge/Flask-Backend-000000?style=for-the-badge&logo=flask&logoColor=white" />
  <img src="https://img.shields.io/badge/ONNX-Runtime-0ea5e9?style=for-the-badge&logo=onnx&logoColor=white" />
  <img src="https://img.shields.io/badge/Computer-Vision-10b981?style=for-the-badge&logo=opencv&logoColor=white" />
  
  <br><br>
  <h1>🧠 MoodVision AI</h1>
  <h3>Smart Emotion Detection & Wellness Assistant</h3>
  <p>A premium, commercial-grade AI platform that detects human emotions in real-time from webcam streams and images using advanced Computer Vision and ONNX neural networks.</p>
</div>

---

## 🌟 Features
- **Real-time Emotion Detection**: Process live webcam feeds or uploaded images with high accuracy.
- **AI Wellness Assistant**: Context-aware physiological recommendations, music suggestions, and productivity tips based on your current emotional state.
- **Premium SaaS Interface**: A stunning, animated 12-column glassmorphism dashboard inspired by modern platforms.
- **Advanced Analytics Engine**: 4 distinct data visualizations (Distribution, Trend, Weekly, Today) tracking your emotional journey.
- **One-Click PDF Reports**: Instantly generate and export your complete emotion history and analytical charts into a formatted PDF.
- **Local Browser Storage**: All data securely processed and cached on your device.

## 🖼️ Screenshots
*(Add your deployment screenshots here!)*
- **Landing Page**: The interactive particles and SPA entry point.
- **Dashboard**: The full 12-column grid showing stats, live camera, and analysis charts.

## 🏗️ Architecture Diagram

```mermaid
graph TD;
    subgraph Frontend [SPA UI - HTML/JS/CSS]
        UI[Glassmorphism Dashboard]
        Cam[WebRTC Camera Stream]
        Chart[Chart.js Analytics]
        PDF[html2pdf Export]
    end

    subgraph Backend [Flask API]
        API[/api/analyze]
        Pre[Image Preprocessor]
        CV[OpenCV Face Detection]
        ONNX[FER+ Emotion Model]
        Well[Wellness Logic Engine]
    end

    Cam -->|Base64 Frame| API
    API --> Pre
    Pre --> CV
    CV --> ONNX
    ONNX --> Well
    Well -->|JSON Response| UI
    UI --> Chart
    UI --> PDF
```

## 🚀 Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/kanishka200720-maker/MoodVision-AI.git
   cd MoodVision-AI
   ```

2. **Install dependencies:**
   *(Ensure you have Python 3 installed)*
   ```bash
   pip install -r requirements.txt
   ```

3. **Run the local server:**
   ```bash
   python app.py
   ```

4. **Access the application:**
   Open `http://localhost:5000` in your browser.

## 🔮 Future Scope
- **Multi-Face Tracking**: Upgrade the detection pipeline to simultaneously analyze and average the mood of crowds.
- **Time-Series Cloud Sync**: Introduce a PostgreSQL backend to persist cross-device analytics.
- **Wearable Integration**: Combine visual emotion detection with smartwatch heart-rate APIs.

---
<div align="center">
  <p><i>Developed as a Final Year Major Project to demonstrate advanced full-stack AI integration.</i></p>
</div>
