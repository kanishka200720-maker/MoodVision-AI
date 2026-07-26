document.addEventListener('DOMContentLoaded', () => {
    const startBtn = document.getElementById('btn-start-camera');
    const stopBtn = document.getElementById('btn-stop-camera');
    const video = document.getElementById('camera-stream');
    const placeholderText = document.getElementById('webcam-text');
    let stream = null;

    if (startBtn && stopBtn && video) {
        startBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            try {
                // Ensure any previous tracks are fully stopped before requesting a new one
                if (stream) {
                    stream.getTracks().forEach(track => track.stop());
                }
                if (video.srcObject) {
                    video.srcObject.getTracks().forEach(track => track.stop());
                }

                stream = await navigator.mediaDevices.getUserMedia({ video: true });
                video.srcObject = stream;
                video.style.display = 'block';
                placeholderText.style.display = 'none';
                startBtn.style.display = 'none';
                stopBtn.style.display = 'block';
                
                // Update status indicator
                const statusInd = document.getElementById('camera-status');
                if(statusInd) {
                    statusInd.innerHTML = '<div style="width: 8px; height: 8px; background: #10b981; border-radius: 50%;"></div> Active';
                    statusInd.style.color = '#10b981';
                    statusInd.style.background = 'rgba(16, 185, 129, 0.2)';
                }
                
                // Also hide bounding box on fresh start
                const boundingBoxCanvas = document.getElementById('bounding-box-canvas');
                if (boundingBoxCanvas) boundingBoxCanvas.style.display = 'none';
            } catch (err) {
                console.error("Error accessing the camera: ", err);
                alert("Could not access the camera. Please make sure you have granted permission.");
            }
        });

        stopBtn.addEventListener('click', (e) => {
            e.preventDefault();
            
            // 1. Stop every MediaStreamTrack using getTracks()
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
            if (video.srcObject) {
                video.srcObject.getTracks().forEach(track => track.stop());
            }
            
            // 2. Set video.srcObject = null
            video.srcObject = null;
            
            // 3. Reset the stream variable
            stream = null;
            
            // 4. Change the button back to "Start Camera"
            stopBtn.style.display = 'none';
            startBtn.style.display = 'block';
            
            // 5. Clear the webcam preview placeholder
            video.style.display = 'none';
            placeholderText.style.display = 'block';
            
            // Update status indicator
            const statusInd = document.getElementById('camera-status');
            if(statusInd) {
                statusInd.innerHTML = '<div style="width: 8px; height: 8px; background: #ef4444; border-radius: 50%;"></div> Inactive';
                statusInd.style.color = '#ef4444';
                statusInd.style.background = 'rgba(239, 68, 68, 0.2)';
            }
            
            // Cleanup UI
            const boundingBoxCanvas = document.getElementById('bounding-box-canvas');
            if (boundingBoxCanvas) boundingBoxCanvas.style.display = 'none';
        });
    }
});
