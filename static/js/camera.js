document.addEventListener('DOMContentLoaded', () => {
    const startBtn = document.getElementById('btn-start-camera');
    const stopBtn = document.getElementById('btn-stop-camera');
    const video = document.getElementById('camera-stream');
    const placeholderText = document.getElementById('webcam-text');
    const statusInd = document.getElementById('camera-status');
    const scanLine = document.getElementById('scanning-line');
    let stream = null;

    if (startBtn && stopBtn && video) {
        startBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            try {
                if (stream) stream.getTracks().forEach(track => track.stop());
                if (video.srcObject) video.srcObject.getTracks().forEach(track => track.stop());

                stream = await navigator.mediaDevices.getUserMedia({ video: true });
                video.srcObject = stream;
                video.style.display = 'block';
                placeholderText.style.display = 'none';
                startBtn.style.display = 'none';
                stopBtn.style.display = 'block';
                
                if (scanLine) scanLine.style.display = 'block';
                
                if(statusInd) {
                    statusInd.innerHTML = '<div style="width: 8px; height: 8px; background: #10b981; border-radius: 50%;"></div> Active';
                    statusInd.style.color = '#10b981';
                    statusInd.style.background = 'rgba(16, 185, 129, 0.2)';
                }
                
                const boundingBoxCanvas = document.getElementById('bounding-box-canvas');
                if (boundingBoxCanvas) boundingBoxCanvas.style.display = 'none';
                
                // Expose stream globally for thumbnail capture in app.js
                window.currentVideoStream = video;
            } catch (err) {
                console.error("Camera error: ", err);
                if (typeof Swal !== 'undefined') {
                    Swal.fire({
                        title: 'Camera Access Denied',
                        text: 'Please check your permissions and try again.',
                        icon: 'error',
                        background: 'var(--bg-gradient)',
                        color: 'var(--text-primary)'
                    });
                } else {
                    alert("Camera access denied.");
                }
            }
        });

        stopBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (stream) stream.getTracks().forEach(track => track.stop());
            if (video.srcObject) video.srcObject.getTracks().forEach(track => track.stop());
            
            video.srcObject = null;
            stream = null;
            window.currentVideoStream = null;
            
            stopBtn.style.display = 'none';
            startBtn.style.display = 'block';
            video.style.display = 'none';
            placeholderText.style.display = 'block';
            
            if (scanLine) scanLine.style.display = 'none';
            
            if(statusInd) {
                statusInd.innerHTML = '<div style="width: 8px; height: 8px; background: #ef4444; border-radius: 50%;"></div> Inactive';
                statusInd.style.color = '#ef4444';
                statusInd.style.background = 'rgba(239, 68, 68, 0.2)';
            }
            
            const boundingBoxCanvas = document.getElementById('bounding-box-canvas');
            if (boundingBoxCanvas) boundingBoxCanvas.style.display = 'none';
        });
    }
});
