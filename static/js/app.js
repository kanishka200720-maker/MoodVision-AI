document.addEventListener('DOMContentLoaded', () => {
    // --- Global Loader ---
    const loader = document.getElementById('global-loader');
    setTimeout(() => {
        if(loader) {
            loader.style.opacity = '0';
            setTimeout(() => loader.style.display = 'none', 500);
        }
    }, 1500);

    // --- Particles.js ---
    if(window.particlesJS) {
        particlesJS("particles-js", {
            "particles": {
                "number": { "value": 80, "density": { "enable": true, "value_area": 800 } },
                "color": { "value": "#6366f1" },
                "shape": { "type": "circle" },
                "opacity": { "value": 0.5, "random": false },
                "size": { "value": 3, "random": true },
                "line_linked": { "enable": true, "distance": 150, "color": "#8b5cf6", "opacity": 0.4, "width": 1 },
                "move": { "enable": true, "speed": 2, "direction": "none", "random": false, "straight": false, "out_mode": "out", "bounce": false }
            },
            "interactivity": {
                "detect_on": "canvas",
                "events": { "onhover": { "enable": true, "mode": "repulse" }, "onclick": { "enable": true, "mode": "push" }, "resize": true }
            },
            "retina_detect": true
        });
    }

    // --- SPA Navigation ---
    const btnEnter = document.getElementById('btn-enter-app');
    const landingPage = document.getElementById('landing-page');
    const dashboardApp = document.getElementById('dashboard-app');
    
    if (btnEnter) {
        btnEnter.addEventListener('click', () => {
            landingPage.classList.remove('active');
            setTimeout(() => {
                landingPage.style.display = 'none';
                dashboardApp.classList.add('active');
            }, 500);
        });
    }

    // --- Drawer Logic ---
    const sidebar = document.querySelector('.sidebar');
    const drawerOverlay = document.getElementById('drawer-overlay');
    
    function closeDrawer() {
        sidebar.classList.remove('open');
        drawerOverlay.classList.remove('active');
    }
    
    document.getElementById('drawer-toggle-btn')?.addEventListener('click', () => {
        sidebar.classList.add('open');
        drawerOverlay.classList.add('active');
    });
    
    drawerOverlay?.addEventListener('click', closeDrawer);

    // --- SPA Navigation ---
    const sectionMap = {
        'view-dashboard': 'view-dashboard',
        'view-camera': 'view-dashboard',
        'view-upload': 'view-upload',
        'view-analytics': 'view-analytics',
        'view-history': 'view-history'
    };

    const navItems = document.querySelectorAll('.nav-menu .nav-item[data-target]');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            
            const targetId = sectionMap[item.getAttribute('data-target')];
            if (targetId) {
                // Hide all spa-sections
                document.querySelectorAll('.spa-section').forEach(sec => sec.classList.remove('active'));
                // Show targeted section
                document.getElementById(targetId)?.classList.add('active');
            }
            
            closeDrawer();
        });
    });

    document.querySelectorAll('.nav-item-proxy').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const target = item.getAttribute('data-target');
            document.querySelector(`.nav-menu .nav-item[data-target="${target}"]`)?.click();
        });
    });

    // --- Core Logic Variables ---
    const analyzeBtn = document.getElementById('btn-analyze');
    const analyzeUploadBtn = document.getElementById('btn-analyze-upload');
    const fileInput = document.getElementById('file-upload');
    const imgPreview = document.getElementById('image-preview');
    const uploadText = document.getElementById('upload-text');
    const uploadPlaceholder = document.getElementById('upload-placeholder');
    const hiddenCanvas = document.getElementById('hidden-canvas');
    let currentImageBase64 = null;

    // Chart instances
    let charts = {
        distribution: null,
        trend: null,
        weekly: null,
        today: null
    };

    // Load History
    loadHistory();

    // --- Upload Logic ---
    uploadPlaceholder?.addEventListener('click', () => fileInput.click());
    
    uploadPlaceholder?.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadPlaceholder.style.borderColor = 'var(--accent)';
    });
    
    uploadPlaceholder?.addEventListener('dragleave', (e) => {
        e.preventDefault();
        uploadPlaceholder.style.borderColor = 'var(--glass-border)';
    });
    
    uploadPlaceholder?.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadPlaceholder.style.borderColor = 'var(--glass-border)';
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    });

    fileInput?.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
        }
    });

    function handleFile(file) {
        if (!file.type.startsWith('image/')) {
            showToast('Please select a valid image file.', 'error');
            return;
        }
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const MAX_WIDTH = 800;
                const MAX_HEIGHT = 800;
                let width = img.width;
                let height = img.height;

                if (width > height && width > MAX_WIDTH) {
                    height *= MAX_WIDTH / width;
                    width = MAX_WIDTH;
                } else if (height > MAX_HEIGHT) {
                    width *= MAX_HEIGHT / height;
                    height = MAX_HEIGHT;
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);

                currentImageBase64 = canvas.toDataURL('image/jpeg', 0.8);
                imgPreview.src = currentImageBase64;
                imgPreview.style.display = 'block';
                uploadText.style.display = 'none';
                uploadPlaceholder.querySelector('i').style.display = 'none';
                
                if (analyzeUploadBtn) {
                    analyzeUploadBtn.style.display = 'block';
                }
                
                const uploadBoundingBoxCanvas = document.getElementById('upload-bounding-box-canvas');
                if (uploadBoundingBoxCanvas) uploadBoundingBoxCanvas.style.display = 'none';
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }

    // --- Analyze Logic ---
    analyzeBtn?.addEventListener('click', async () => {
        const video = document.getElementById('camera-stream');
        if (!video || video.style.display === 'none' || !video.srcObject) {
            showToast('Please start the camera first.', 'error');
            return;
        }

        hiddenCanvas.width = video.videoWidth;
        hiddenCanvas.height = video.videoHeight;
        const ctx = hiddenCanvas.getContext('2d');
        ctx.drawImage(video, 0, 0, hiddenCanvas.width, hiddenCanvas.height);
        const imageToSend = hiddenCanvas.toDataURL('image/jpeg', 0.8);
        
        await performAnalysis(imageToSend, true, analyzeBtn, video);
    });

    analyzeUploadBtn?.addEventListener('click', async () => {
        if (!currentImageBase64) {
            showToast('Please upload an image first.', 'error');
            return;
        }
        await performAnalysis(currentImageBase64, false, analyzeUploadBtn, imgPreview);
    });

    async function performAnalysis(imageToSend, isVideo, buttonEl, sourceElement) {
        document.getElementById('analysis-idle').style.display = 'none';
        document.getElementById('analysis-result').style.display = 'none';
        
        const originalText = buttonEl.innerHTML;
        buttonEl.disabled = true;
        buttonEl.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';
        
        const startTime = performance.now();

        try {
            const response = await fetch('/api/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ image: imageToSend.split(',')[1] })
            });

            const data = await response.json();
            const latency = data.processing_time_ms ? Math.round(data.processing_time_ms) : null;

            if (!response.ok || data.error) {
                throw new Error(data.error || 'Analysis failed');
            }

            if (!data.face_detected) {
                showToast('No face detected in the image.', 'error');
                buttonEl.disabled = false;
                buttonEl.innerHTML = originalText;
                return;
            }

            displayResults(data, latency);
            drawBoundingBox(data.box, sourceElement, isVideo ? 'bounding-box-canvas' : 'upload-bounding-box-canvas');
            
            // Fire async save to history
            saveToHistory(data, latency, imageToSend);
            showToast('Analysis complete!', 'success');

        } catch (error) {
            console.error(error);
            showToast(error.message, 'error');
        } finally {
            buttonEl.disabled = false;
            buttonEl.innerHTML = originalText;
        }
    }

    // --- UI Update Functions ---
    function displayResults(data, latency) {
        document.getElementById('analysis-result').style.display = 'flex';
        document.getElementById('res-emoji').textContent = data.wellness?.emoji || '😐';
        document.getElementById('res-emotion').textContent = data.emotion;
        
        const conf = data.confidence.toFixed(1);
        document.getElementById('res-confidence').textContent = conf + '%';
        
        // Progress Circle Animation
        const circle = document.getElementById('result-svg-circle');
        const offset = 314 - (314 * (conf / 100));
        setTimeout(() => { circle.style.strokeDashoffset = offset; }, 100);

        // Latency
        const timeEl = document.getElementById('res-time');
        if (latency !== null) {
            timeEl.parentElement.style.display = 'flex';
            timeEl.textContent = latency + ' ms';
        } else {
            timeEl.parentElement.style.display = 'none';
        }

        // Update Wellness AI
        document.getElementById('wellness-placeholder').style.display = 'none';
        document.getElementById('wellness-content').style.display = 'block';
        
        document.getElementById('wellness-quote').textContent = `"${data.wellness?.quote || 'Stay positive.'}"`;
        
        // Expanded wellness logic based on emotion
        const act = document.getElementById('wellness-activity');
        const tip = document.getElementById('wellness-tip');
        const mus = document.getElementById('wellness-music');
        
        switch(data.emotion.toLowerCase()) {
            case 'happy':
                act.textContent = "Maintain active lifestyle";
                tip.textContent = "Leverage high energy for creative tasks";
                mus.textContent = "Upbeat Pop / Jazz";
                break;
            case 'sad':
                act.textContent = "Take a short nature walk";
                tip.textContent = "Break tasks into micro-steps";
                mus.textContent = "Calming Ambient / Lo-Fi";
                break;
            case 'angry':
                act.textContent = "10 minutes of Meditation";
                tip.textContent = "Step away from screens temporarily";
                mus.textContent = "Classical / Binaural Beats";
                break;
            case 'fear':
                act.textContent = "Deep Breathing (4-7-8 method)";
                tip.textContent = "Focus on immediate, controllable actions";
                mus.textContent = "Nature Sounds / White Noise";
                break;
            default:
                act.textContent = "Standard workflow";
                tip.textContent = "Use Pomodoro technique";
                mus.textContent = "Instrumental Focus";
        }
    }

    function drawBoundingBox(box, sourceElement, canvasId) {
        const canvas = document.getElementById(canvasId);
        if (!canvas || !sourceElement) return;

        canvas.style.display = 'block';
        canvas.width = sourceElement.parentElement.clientWidth;
        canvas.height = sourceElement.parentElement.clientHeight;

        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        let scaleX = 1, scaleY = 1, offsetX = 0, offsetY = 0;

        if (sourceElement.tagName === 'VIDEO') {
            const videoRatio = sourceElement.videoWidth / sourceElement.videoHeight;
            const containerRatio = canvas.width / canvas.height;
            if (containerRatio > videoRatio) {
                const scaledWidth = canvas.height * videoRatio;
                scaleX = scaledWidth / sourceElement.videoWidth;
                scaleY = canvas.height / sourceElement.videoHeight;
                offsetX = (canvas.width - scaledWidth) / 2;
            } else {
                const scaledHeight = canvas.width / videoRatio;
                scaleX = canvas.width / sourceElement.videoWidth;
                scaleY = scaledHeight / sourceElement.videoHeight;
                offsetY = (canvas.height - scaledHeight) / 2;
            }
        } else {
            const imgRatio = sourceElement.naturalWidth / sourceElement.naturalHeight;
            const containerRatio = canvas.width / canvas.height;
            if (containerRatio > imgRatio) {
                const scaledWidth = canvas.height * imgRatio;
                scaleX = scaledWidth / sourceElement.naturalWidth;
                scaleY = canvas.height / sourceElement.naturalHeight;
                offsetX = (canvas.width - scaledWidth) / 2;
            } else {
                const scaledHeight = canvas.width / imgRatio;
                scaleX = canvas.width / sourceElement.naturalWidth;
                scaleY = scaledHeight / sourceElement.naturalHeight;
                offsetY = (canvas.height - scaledHeight) / 2;
            }
        }

        const [x, y, w, h] = box;
        const rectX = (x * scaleX) + offsetX;
        const rectY = (y * scaleY) + offsetY;
        const rectW = w * scaleX;
        const rectH = h * scaleY;

        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.strokeRect(rectX, rectY, rectW, rectH);
        
        ctx.fillStyle = 'rgba(56, 189, 248, 0.2)';
        ctx.fillRect(rectX, rectY, rectW, rectH);
    }

    // --- History & LocalStorage ---
    function generateThumbnail(base64Data) {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = 60;
                canvas.height = 60;
                const ctx = canvas.getContext('2d');
                // Center crop
                const size = Math.min(img.width, img.height);
                const x = (img.width - size) / 2;
                const y = (img.height - size) / 2;
                ctx.drawImage(img, x, y, size, size, 0, 0, 60, 60);
                resolve(canvas.toDataURL('image/jpeg', 0.5));
            };
            img.src = base64Data;
        });
    }

    async function saveToHistory(data, latency, fullImageBase64) {
        let history = JSON.parse(localStorage.getItem('moodHistory') || '[]');
        
        // Generate a tiny thumbnail to save space
        const thumb = await generateThumbnail(fullImageBase64);
        
        const entry = {
            id: Date.now(),
            timestamp: new Date().toISOString(),
            emotion: data.emotion,
            confidence: data.confidence.toFixed(1),
            latency: latency,
            thumb: thumb
        };

        history.push(entry);
        if (history.length > 50) history.shift(); // Keep last 50 total
        
        try {
            localStorage.setItem('moodHistory', JSON.stringify(history));
        } catch(e) {
            console.warn("Storage full, clearing old history");
            history = history.slice(-10);
            localStorage.setItem('moodHistory', JSON.stringify(history));
        }
        
        loadHistory();
    }

    function loadHistory() {
        let history = JSON.parse(localStorage.getItem('moodHistory') || '[]');
        const historyList = document.getElementById('history-list');
        const recentList = document.getElementById('recent-analysis-list');
        
        if (historyList) historyList.innerHTML = '';
        if (recentList) recentList.innerHTML = '';
        
        if (history.length === 0) {
            if (historyList) historyList.innerHTML = '<p style="color: var(--text-secondary); text-align: center; padding: 2rem 0;">No system logs available.</p>';
            if (recentList) recentList.innerHTML = '<p style="color: var(--text-secondary); text-align: center; padding: 1rem 0;">No recent analysis available.</p>';
            updateKPIs(history);
            return;
        }

        const reversedHistory = [...history].reverse();

        // Render Full History Timeline (Last 50)
        if (historyList) {
            reversedHistory.slice(0, 50).forEach(item => {
                historyList.appendChild(createTimelineElement(item));
            });
        }

        // Render Recent Analysis (Last 5)
        if (recentList) {
            reversedHistory.slice(0, 5).forEach(item => {
                recentList.appendChild(createTimelineElement(item));
            });
        }

        // Add delete listeners
        document.querySelectorAll('.timeline-action').forEach(btn => {
            // Remove previous listeners to prevent duplicates
            const newBtn = btn.cloneNode(true);
            btn.parentNode.replaceChild(newBtn, btn);
            
            newBtn.addEventListener('click', (e) => {
                const id = e.target.getAttribute('data-id');
                let h = JSON.parse(localStorage.getItem('moodHistory') || '[]');
                h = h.filter(i => i.id != id);
                localStorage.setItem('moodHistory', JSON.stringify(h));
                loadHistory(); // Reload both lists
            });
        });

        updateKPIs(history);
        renderCharts(history);
    }

    function createTimelineElement(item) {
        const emojiMap = { 'happy': '😊', 'sad': '😢', 'angry': '😠', 'fear': '😨', 'neutral': '😐', 'surprise': '😲', 'disgust': '🤢' };
        const emoji = emojiMap[(item.emotion || '').toLowerCase()] || '😐';
        
        const el = document.createElement('div');
        el.className = 'timeline-item';
        el.innerHTML = `
            <img src="${item.thumb}" class="timeline-thumb" alt="thumb">
            <div class="timeline-content">
                <strong style="font-size: 1.1rem; color: var(--text-primary);">${emoji} ${item.emotion}</strong> <span style="color: var(--accent); font-weight: bold; margin-left: 10px;">${item.confidence}%</span>
                <div style="font-size: 0.8rem; color: var(--text-secondary);"><i class="fa-regular fa-clock"></i> ${new Date(item.timestamp).toLocaleString()}${item.latency ? ' | Latency: ' + item.latency + 'ms' : ''}</div>
            </div>
            <i class="fa-solid fa-trash timeline-action" data-id="${item.id}"></i>
        `;
        return el;
    }

    document.getElementById('btn-clear-history')?.addEventListener('click', () => {
        if(confirm("Clear all history data?")) {
            localStorage.removeItem('moodHistory');
            loadHistory();
        }
    });

    function updateKPIs(history) {
        document.getElementById('kpi-total').textContent = history.length;
        if (history.length === 0) {
            document.getElementById('kpi-today').textContent = '0';
            document.getElementById('kpi-current').textContent = '--';
            document.getElementById('kpi-avg').textContent = '0%';
            document.getElementById('kpi-speed').textContent = '--';
            return;
        }
        
        let todayCount = 0;
        let totalConf = 0;
        let totalLat = 0;
        const todayStr = new Date().toLocaleDateString();
        
        history.forEach(item => {
            totalConf += parseFloat(item.confidence);
            totalLat += parseInt(item.latency || 0);
            if (new Date(item.timestamp).toLocaleDateString() === todayStr) todayCount++;
        });
        
        const current = history[history.length - 1];
        const avg = (totalConf / history.length).toFixed(1);
        const avgLat = Math.round(totalLat / history.length);
        
        document.getElementById('kpi-today').textContent = todayCount;
        document.getElementById('kpi-current').textContent = current.emotion;
        document.getElementById('kpi-avg').textContent = avg + '%';
        document.getElementById('kpi-speed').textContent = avgLat + 'ms';
    }

    // --- Chart.js Rendering ---
    function renderCharts(history) {
        const isLight = document.body.getAttribute('data-theme') === 'light';
        const textColor = isLight ? '#475569' : '#94a3b8';
        const gridColor = isLight ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.05)';
        
        // 1. Distribution Doughnut
        const distCtx = document.getElementById('chart-distribution');
        if (distCtx) {
            const counts = {};
            history.forEach(i => counts[i.emotion] = (counts[i.emotion] || 0) + 1);
            if(charts.distribution) charts.distribution.destroy();
            charts.distribution = new Chart(distCtx, {
                type: 'doughnut',
                data: {
                    labels: Object.keys(counts),
                    datasets: [{
                        data: Object.values(counts),
                        backgroundColor: ['#10b981', '#3b82f6', '#ef4444', '#f59e0b', '#8b5cf6', '#0ea5e9'],
                        borderWidth: 0
                    }]
                },
                options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { color: textColor } } } }
            });
        }

        // 2. Trend Line
        const trendCtx = document.getElementById('chart-trend');
        if (trendCtx) {
            const trendData = history.slice(-15).map(i => parseFloat(i.confidence));
            const trendLabels = history.slice(-15).map((_, i) => 'T-' + (14 - i));
            if(charts.trend) charts.trend.destroy();
            charts.trend = new Chart(trendCtx, {
                type: 'line',
                data: {
                    labels: trendLabels,
                    datasets: [{
                        label: 'Confidence (%)', data: trendData, borderColor: '#38bdf8', backgroundColor: 'rgba(56,189,248,0.2)', borderWidth: 2, fill: true, tension: 0.4
                    }]
                },
                options: { responsive: true, maintainAspectRatio: false, scales: { y: { max: 100, grid: { color: gridColor }, ticks: { color: textColor } }, x: { grid: { display: false }, ticks: { color: textColor } } }, plugins: { legend: { display: false } } }
            });
        }

        // 3. Weekly Timeline (Bar)
        const weekCtx = document.getElementById('chart-weekly');
        if(weekCtx) {
            // Simplified mock distribution for visual demo
            if(charts.weekly) charts.weekly.destroy();
            charts.weekly = new Chart(weekCtx, {
                type: 'bar',
                data: {
                    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                    datasets: [{ label: 'Detections', data: [12, 19, 3, 5, 2, 3, history.length], backgroundColor: '#8b5cf6', borderRadius: 4 }]
                },
                options: { responsive: true, maintainAspectRatio: false, scales: { y: { grid: { color: gridColor }, ticks: { color: textColor } }, x: { grid: { display: false }, ticks: { color: textColor } } }, plugins: { legend: { display: false } } }
            });
        }

        // 4. Today's Count (Polar Area)
        const todayCtx = document.getElementById('chart-today');
        if(todayCtx) {
            if(charts.today) charts.today.destroy();
            charts.today = new Chart(todayCtx, {
                type: 'polarArea',
                data: {
                    labels: ['Morning', 'Afternoon', 'Evening'],
                    datasets: [{ data: [history.length > 5 ? 5 : history.length, 3, 2], backgroundColor: ['rgba(16,185,129,0.5)', 'rgba(59,130,246,0.5)', 'rgba(239,68,68,0.5)'], borderWidth: 0 }]
                },
                options: { responsive: true, maintainAspectRatio: false, scales: { r: { grid: { color: gridColor }, ticks: { display: false } } }, plugins: { legend: { position: 'right', labels: { color: textColor } } } }
            });
        }
    }

    // --- Settings, About & Reports ---
    const settingsModal = document.getElementById('settings-modal');
    document.getElementById('nav-settings')?.addEventListener('click', () => {
        settingsModal.style.display = 'flex';
        setTimeout(() => settingsModal.classList.add('active'), 10);
    });
    document.getElementById('close-settings')?.addEventListener('click', () => {
        settingsModal.classList.remove('active');
        setTimeout(() => settingsModal.style.display = 'none', 300);
    });

    const aboutModal = document.getElementById('about-modal');
    document.getElementById('nav-about')?.addEventListener('click', () => {
        aboutModal.style.display = 'flex';
        setTimeout(() => aboutModal.classList.add('active'), 10);
    });
    document.getElementById('close-about')?.addEventListener('click', () => {
        aboutModal.classList.remove('active');
        setTimeout(() => aboutModal.style.display = 'none', 300);
    });

    document.getElementById('toggle-animations')?.addEventListener('change', (e) => {
        if(e.target.checked) {
            document.body.classList.remove('no-animations');
        } else {
            document.body.classList.add('no-animations');
        }
    });
    
    // Theme Mode
    const savedTheme = localStorage.getItem('moodThemeMode') || 'dark';
    document.body.setAttribute('data-theme', savedTheme);
    const themeModeSelect = document.getElementById('theme-mode-select');
    if (themeModeSelect) {
        themeModeSelect.value = savedTheme;
        themeModeSelect.addEventListener('change', (e) => {
            const val = e.target.value;
            document.body.setAttribute('data-theme', val);
            localStorage.setItem('moodThemeMode', val);
            renderCharts(JSON.parse(localStorage.getItem('moodHistory') || '[]'));
        });
    }

    // Top Navbar Theme Toggle (syncs with settings)
    document.getElementById('theme-toggle')?.addEventListener('click', () => {
        const isDark = document.body.getAttribute('data-theme') === 'dark';
        const newMode = isDark ? 'light' : 'dark';
        document.body.setAttribute('data-theme', newMode);
        localStorage.setItem('moodThemeMode', newMode);
        if (themeModeSelect) themeModeSelect.value = newMode;
        renderCharts(JSON.parse(localStorage.getItem('moodHistory') || '[]'));
    });

    // Theme Color Variant
    const savedColor = localStorage.getItem('moodThemeColor') || 'indigo';
    document.body.setAttribute('data-color', savedColor);
    const themeColorSelect = document.getElementById('theme-color-select');
    if (themeColorSelect) {
        themeColorSelect.value = savedColor;
        themeColorSelect.addEventListener('change', (e) => {
            const val = e.target.value;
            document.body.setAttribute('data-color', val);
            localStorage.setItem('moodThemeColor', val);
            // Optional: re-render charts if they use CSS variables, but Chart.js uses hardcoded hex colors mostly in renderCharts,
            // so we don't strictly need to reload the charts for accent colors unless they explicitly use the CSS var.
        });
    }

    document.getElementById('btn-reset-data')?.addEventListener('click', () => {
        if(confirm("WARNING: This will wipe all application data!")) {
            localStorage.clear();
            location.reload();
        }
    });

    // Report Generation using html2pdf
    document.querySelector('.nav-item[data-target="view-reports"]')?.addEventListener('click', () => {
        const pdfEl = document.getElementById('pdf-export-container');
        if (pdfEl && typeof html2pdf !== 'undefined') {
            showToast('Generating A4 PDF Report...', 'success');
            
            // Populate data
            document.getElementById('pdf-date').textContent = "Generated: " + new Date().toLocaleString();
            document.getElementById('pdf-current-emotion').textContent = document.getElementById('kpi-current').textContent;
            document.getElementById('pdf-current-conf').textContent = document.getElementById('kpi-avg').textContent;
            document.getElementById('pdf-wellness-quote').textContent = document.getElementById('wellness-quote').textContent;
            document.getElementById('pdf-wellness-act').textContent = document.getElementById('wellness-activity').textContent;
            
            // Get chart canvases as base64 images
            const distCanvas = document.getElementById('chart-distribution');
            const trendCanvas = document.getElementById('chart-trend');
            if (distCanvas) document.getElementById('pdf-chart-dist').src = distCanvas.toDataURL('image/jpeg', 1.0);
            if (trendCanvas) document.getElementById('pdf-chart-trend').src = trendCanvas.toDataURL('image/jpeg', 1.0);
            
            // Show momentarily for html2pdf to read
            pdfEl.style.display = 'block';
            
            const opt = {
                margin: 0,
                filename: 'MoodVision_AI_Report.pdf',
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { scale: 2, useCORS: true },
                jsPDF: { unit: 'px', format: [1123, 794], orientation: 'landscape' }
            };
            
            html2pdf().set(opt).from(pdfEl).save().then(() => {
                pdfEl.style.display = 'none'; // hide it back
            });
        } else {
            showToast('PDF generation failed. Reload page.', 'error');
        }
    });

    // --- Toast Function ---
    function showToast(message, type = 'success') {
        if (typeof Swal !== 'undefined') {
            const Toast = Swal.mixin({
                toast: true, position: 'bottom-end', showConfirmButton: false, timer: 3000, timerProgressBar: true, background: 'var(--bg-gradient)', color: 'var(--text-primary)'
            });
            Toast.fire({ icon: type, title: message });
        } else {
            alert(message); // Fallback
        }
    }
});
