document.addEventListener('DOMContentLoaded', () => {
    const uploadBtn = document.getElementById('btn-upload-image');
    const analyzeBtn = document.getElementById('btn-analyze');
    const fileInput = document.getElementById('file-upload');
    const uploadPlaceholder = document.getElementById('upload-placeholder');
    const uploadText = document.getElementById('upload-text');
    const imagePreview = document.getElementById('image-preview');

    const themeToggle = document.getElementById('theme-toggle');
    const toastContainer = document.getElementById('toast-container');
    
    // UI Elements for Analysis
    const idleDiv = document.getElementById('analysis-idle');
    const loadingDiv = document.getElementById('analysis-loading');
    const resultDiv = document.getElementById('analysis-result');
    const resEmotion = document.getElementById('res-emotion');
    const resEmoji = document.getElementById('res-emoji');
    const resConfidence = document.getElementById('res-confidence');
    const resConfidenceBar = document.getElementById('res-confidence-bar');
    const resBox = document.getElementById('res-box');
    const resTime = document.getElementById('res-time');
    
    // Wellness
    const wellnessPlaceholder = document.getElementById('wellness-placeholder');
    const wellnessContent = document.getElementById('wellness-content');
    const wellnessQuote = document.getElementById('wellness-quote');
    const wellnessSuggestion = document.getElementById('wellness-suggestion');
    
    const hiddenCanvas = document.getElementById('hidden-canvas');
    const video = document.getElementById('camera-stream');
    const boundingBoxCanvas = document.getElementById('bounding-box-canvas');

    let currentImageData = null;
    let chartInstance = null;
    let barChartInstance = null;

    // ----- Toasts -----
    function showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        toastContainer.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // ----- Theme Toggle -----
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.body.setAttribute('data-theme', savedTheme);
    
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const current = document.body.getAttribute('data-theme');
            const next = current === 'dark' ? 'light' : 'dark';
            document.body.setAttribute('data-theme', next);
            localStorage.setItem('theme', next);
            updateChartTheme(next);
        });
    }

    // ----- History & Chart -----
    function loadHistory() {
        const historyList = document.getElementById('history-list');
        if (!historyList) return;
        
        let history = JSON.parse(localStorage.getItem('moodHistory') || '[]');
        historyList.innerHTML = '';
        
        if (history.length === 0) {
            historyList.innerHTML = '<p style="color: var(--text-secondary);">No history yet.</p>';
            renderChart([]);
            return;
        }

        history.slice().reverse().forEach(item => {
            const el = document.createElement('div');
            el.style.padding = '10px';
            el.style.background = 'var(--glass-bg)';
            el.style.borderRadius = '8px';
            el.innerHTML = `<strong>${item.emotion}</strong> (${item.confidence}%) - <span style="font-size:0.8rem; color:var(--text-secondary);">${new Date(item.timestamp).toLocaleString()}</span>`;
            historyList.appendChild(el);
        });

        renderChart(history);
    }

    function renderChart(history) {
        const ctx = document.getElementById('emotion-chart');
        if (!ctx) return;
        
        const counts = {};
        history.forEach(item => {
            counts[item.emotion] = (counts[item.emotion] || 0) + 1;
        });

        const data = {
            labels: Object.keys(counts),
            datasets: [{
                data: Object.values(counts),
                backgroundColor: [
                    '#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#64748b'
                ]
            }]
        };

        const theme = document.body.getAttribute('data-theme');
        const textColor = theme === 'dark' ? '#f8fafc' : '#102a43';

        if (chartInstance) {
            chartInstance.destroy();
        }

        chartInstance = new Chart(ctx, {
            type: 'doughnut',
            data: data,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { labels: { color: textColor } }
                }
            }
        });

        // Bar Chart
        const barCtx = document.getElementById('emotion-bar-chart');
        if (!barCtx) return;

        if (barChartInstance) {
            barChartInstance.destroy();
        }

        barChartInstance = new Chart(barCtx, {
            type: 'bar',
            data: data,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { ticks: { color: textColor, stepSize: 1 }, grid: { color: 'rgba(255,255,255,0.1)' } },
                    x: { ticks: { color: textColor }, grid: { display: false } }
                }
            }
        });
    }

    function updateChartTheme(theme) {
        const textColor = theme === 'dark' ? '#f8fafc' : '#102a43';
        if (chartInstance) {
            chartInstance.options.plugins.legend.labels.color = textColor;
            chartInstance.update();
        }
        if (barChartInstance) {
            barChartInstance.options.scales.x.ticks.color = textColor;
            barChartInstance.options.scales.y.ticks.color = textColor;
            barChartInstance.update();
        }
    }

    document.getElementById('btn-clear-history')?.addEventListener('click', () => {
        localStorage.removeItem('moodHistory');
        loadHistory();
        showToast('History cleared.');
    });

    loadHistory(); // Initial load

    // ----- Bounding Box logic -----
    function drawBoundingBox(box) {
        if (!box) {
            boundingBoxCanvas.style.display = 'none';
            return;
        }
        
        // Match canvas size to the underlying media
        let mediaWidth, mediaHeight;
        
        if (video && video.style.display !== 'none') {
            mediaWidth = video.videoWidth;
            mediaHeight = video.videoHeight;
        } else {
            mediaWidth = imagePreview.naturalWidth;
            mediaHeight = imagePreview.naturalHeight;
        }

        boundingBoxCanvas.width = mediaWidth;
        boundingBoxCanvas.height = mediaHeight;
        
        const ctx = boundingBoxCanvas.getContext('2d');
        ctx.clearRect(0, 0, boundingBoxCanvas.width, boundingBoxCanvas.height);
        
        ctx.strokeStyle = '#10b981'; // green
        ctx.lineWidth = 4;
        ctx.strokeRect(box[0], box[1], box[2], box[3]);
        
        boundingBoxCanvas.style.display = 'block';
    }

    // ----- Image Compression -----
    function compressImage(file, callback) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                const max_size = 800;
                let w = img.width;
                let h = img.height;
                if (w > max_size || h > max_size) {
                    if (w > h) { h = Math.round((h * max_size) / w); w = max_size; } 
                    else { w = Math.round((w * max_size) / h); h = max_size; }
                }
                const canvas = document.createElement('canvas');
                canvas.width = w; canvas.height = h;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, w, h);
                callback(canvas.toDataURL('image/jpeg', 0.8)); // just use the compressed one
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }

    // Handle file selection
    const handleFile = (file) => {
        if (file && file.type.startsWith('image/')) {
            compressImage(file, (compressedBase64) => {
                currentImageData = compressedBase64;
                imagePreview.src = compressedBase64;
                imagePreview.style.display = 'block';
                uploadText.style.display = 'none';
                boundingBoxCanvas.style.display = 'none'; // clear previous box
                
                if (video) video.style.display = 'none'; // ensure video is hidden if uploading
            });
        } else {
            showToast('Please select a valid image file.', 'error');
        }
    };

    if (fileInput) {
        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) handleFile(e.target.files[0]);
        });
    }

    if (uploadBtn && fileInput) {
        uploadBtn.addEventListener('click', (e) => { e.preventDefault(); fileInput.click(); });
    }

    if (uploadPlaceholder && fileInput) {
        uploadPlaceholder.addEventListener('click', () => { fileInput.click(); });
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            uploadPlaceholder.addEventListener(eventName, e => { e.preventDefault(); e.stopPropagation(); }, false);
        });
        ['dragenter', 'dragover'].forEach(eventName => {
            uploadPlaceholder.addEventListener(eventName, () => {
                uploadPlaceholder.style.borderColor = 'var(--accent)';
                uploadPlaceholder.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
            }, false);
        });
        ['dragleave', 'drop'].forEach(eventName => {
            uploadPlaceholder.addEventListener(eventName, () => {
                uploadPlaceholder.style.borderColor = 'var(--glass-border)';
                uploadPlaceholder.style.backgroundColor = 'transparent';
            }, false);
        });
        uploadPlaceholder.addEventListener('drop', (e) => {
            if (e.dataTransfer.files.length > 0) handleFile(e.dataTransfer.files[0]);
        }, false);
    }

    // Handle analyze button
    if (analyzeBtn) {
        analyzeBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            
            // Capture camera if active
            if (video && video.style.display !== 'none' && video.srcObject) {
                const ctx = hiddenCanvas.getContext('2d');
                hiddenCanvas.width = video.videoWidth || 640;
                hiddenCanvas.height = video.videoHeight || 480;
                ctx.drawImage(video, 0, 0, hiddenCanvas.width, hiddenCanvas.height);
                currentImageData = hiddenCanvas.toDataURL('image/jpeg', 0.8);
                imagePreview.style.display = 'none'; // hide upload image if using cam
            }

            if (!currentImageData) {
                showToast('Please upload an image or start the camera first.', 'error');
                return;
            }

            idleDiv.style.display = 'none';
            resultDiv.style.display = 'none';
            loadingDiv.style.display = 'block';
            boundingBoxCanvas.style.display = 'none';

            try {
                const response = await fetch('/api/analyze', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ image: currentImageData })
                });

                const result = await response.json();
                loadingDiv.style.display = 'none';

                if (result.error) {
                    showToast(result.error, 'error');
                    idleDiv.style.display = 'block';
                    return;
                }

                if (!result.face_detected) {
                    showToast("No face detected. Please try again.", 'error');
                    idleDiv.style.display = 'block';
                    return;
                }

                // Update UI
                resEmotion.textContent = result.emotion;
                resEmoji.textContent = result.wellness?.emoji || '';
                resConfidence.textContent = result.confidence;
                resConfidenceBar.style.width = `${result.confidence}%`;
                resBox.textContent = `[${result.box.join(', ')}]`;
                resTime.textContent = result.processing_time_ms;
                
                // Draw Box
                drawBoundingBox(result.box);

                // Wellness
                if (result.wellness) {
                    wellnessPlaceholder.style.display = 'none';
                    wellnessQuote.textContent = `"${result.wellness.quote}"`;
                    wellnessSuggestion.textContent = result.wellness.suggestion;
                    wellnessContent.style.display = 'block';
                }

                resultDiv.style.display = 'block';
                showToast('Analysis complete!');

                // Save to history
                let history = JSON.parse(localStorage.getItem('moodHistory') || '[]');
                history.push({
                    emotion: result.emotion,
                    confidence: result.confidence,
                    timestamp: new Date().toISOString()
                });
                // Keep only last 20
                if (history.length > 20) history.shift();
                localStorage.setItem('moodHistory', JSON.stringify(history));
                
                loadHistory();

            } catch (err) {
                console.error(err);
                showToast('An error occurred during analysis.', 'error');
                loadingDiv.style.display = 'none';
                idleDiv.style.display = 'block';
            }
        });
    }

    // ----- Modals & Shortcuts -----
    const aboutModal = document.getElementById('about-modal');
    const settingsModal = document.getElementById('settings-modal');
    
    document.getElementById('btn-about')?.addEventListener('click', () => aboutModal.style.display = 'flex');
    document.getElementById('btn-settings')?.addEventListener('click', () => settingsModal.style.display = 'flex');

    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', (e) => e.target.closest('.modal').style.display = 'none');
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal').forEach(m => m.style.display = 'none');
        }
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
        
        switch (e.key.toLowerCase()) {
            case 'c':
                document.getElementById('btn-start-camera')?.click();
                break;
            case 'u':
                uploadBtn?.click();
                break;
            case 'a':
                analyzeBtn?.click();
                break;
            case 't':
                themeToggle?.click();
                break;
        }
    });

});
