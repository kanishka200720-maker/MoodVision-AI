document.addEventListener('DOMContentLoaded', () => {
    // --- Page Loader ---
    const pageLoader = document.getElementById('page-loader');
    if (pageLoader) {
        setTimeout(() => {
            pageLoader.style.opacity = '0';
            setTimeout(() => pageLoader.remove(), 500);
        }, 500); // Small delay to let fonts and assets settle
    }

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
            historyList.innerHTML = '<p style="color: var(--text-secondary); text-align: center; padding: 2rem 0;">No history recorded yet.</p>';
            updateKPIs(history);
            return;
        }

        // Limit to last 5 detections for recent history
        history.slice(-5).reverse().forEach(item => {
            const el = document.createElement('div');
            el.style.padding = '10px 15px';
            el.style.background = 'rgba(0,0,0,0.2)';
            el.style.border = '1px solid var(--glass-border)';
            el.style.borderRadius = '10px';
            el.style.display = 'flex';
            el.style.justifyContent = 'space-between';
            el.style.alignItems = 'center';
            
            el.innerHTML = `
                <div>
                    <strong style="color: var(--text-primary); font-size: 1.05rem;">${item.emotion}</strong>
                    <div style="font-size:0.75rem; color:var(--text-secondary);"><i class="fa-regular fa-clock"></i> ${new Date(item.timestamp).toLocaleString()}</div>
                </div>
                <div style="color: var(--accent); font-weight: bold;">${item.confidence}%</div>
            `;
            historyList.appendChild(el);
        });

        updateKPIs(history);
        renderChart(history);
    }

    function updateKPIs(history) {
        document.getElementById('kpi-total').textContent = history.length;
        if (history.length === 0) {
            document.getElementById('kpi-today').textContent = '0';
            document.getElementById('kpi-current').textContent = '--';
            document.getElementById('kpi-avg').textContent = '0%';
            return;
        }
        
        let todayCount = 0;
        let totalConf = 0;
        const todayStr = new Date().toLocaleDateString();
        
        history.forEach(item => {
            const conf = parseFloat(item.confidence);
            totalConf += conf;
            if (new Date(item.timestamp).toLocaleDateString() === todayStr) {
                todayCount++;
            }
        });
        
        const current = history[history.length - 1];
        const avg = (totalConf / history.length).toFixed(1);
        
        document.getElementById('kpi-today').textContent = todayCount;
        document.getElementById('kpi-current').textContent = current.emotion;
        document.getElementById('kpi-avg').textContent = avg + '%';
    }

    function renderChart(history) {
        const ctx = document.getElementById('emotion-chart');
        const barCtx = document.getElementById('emotion-line-chart');
        if (!ctx || !barCtx) return;
        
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

        if (chartInstance) {
            chartInstance.destroy();
        }
        if (barChartInstance) {
            barChartInstance.destroy();
        }

        const isLight = document.body.getAttribute('data-theme') === 'light';
        const textColor = isLight ? '#475569' : '#94a3b8';
        const gridColor = isLight ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.05)';

        // Doughnut Chart for Distribution
        chartInstance = new Chart(ctx, {
            type: 'doughnut',
            data: data,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right',
                        labels: { color: textColor }
                    }
                }
            }
        });

        // Line Chart for Trend
        const trendLabels = history.slice(-10).map((_, i) => 'T-' + (9 - i));
        const trendData = history.slice(-10).map(item => parseFloat(item.confidence));

        barChartInstance = new Chart(barCtx, {
            type: 'line',
            data: {
                labels: trendLabels,
                datasets: [{
                    label: 'Confidence Trend (%)',
                    data: trendData,
                    borderColor: '#38bdf8',
                    backgroundColor: 'rgba(56, 189, 248, 0.2)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#8b5cf6'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        grid: { color: gridColor },
                        ticks: { color: textColor }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { color: textColor }
                    }
                },
                plugins: {
                    legend: { display: false }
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
    const fab = document.getElementById('fab-action');
    
    if (fab) {
        fab.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
    
    document.getElementById('btn-about')?.addEventListener('click', () => {
        aboutModal.style.display = 'flex';
        setTimeout(() => aboutModal.classList.add('show'), 10);
    });
    document.getElementById('btn-settings')?.addEventListener('click', () => {
        settingsModal.style.display = 'flex';
        setTimeout(() => settingsModal.classList.add('show'), 10);
    });

    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modal = e.target.closest('.modal');
            modal.classList.remove('show');
            setTimeout(() => modal.style.display = 'none', 300);
        });
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal.show').forEach(m => {
                m.classList.remove('show');
                setTimeout(() => m.style.display = 'none', 300);
            });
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
