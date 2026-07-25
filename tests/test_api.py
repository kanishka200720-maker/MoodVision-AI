import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from app import app
import base64
import json

client = app.test_client()
with open('tests/test_face.jpg', 'rb') as f:
    b64 = base64.b64encode(f.read()).decode()

response = client.post('/api/analyze', json={'image': 'data:image/jpeg;base64,'+b64})
print(response.status_code)
print(response.get_data(as_text=True))
