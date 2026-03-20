// Dashboard JavaScript with Face Recognition

let currentUser = null;
let video = null;
let canvas = null;
let modelsLoaded = false;
let faceDetectionInterval = null;
let attendanceRecords = [];

document.addEventListener('DOMContentLoaded', async () => {
    // Check authentication
    const userStr = localStorage.getItem('currentUser');
    if (!userStr) {
        window.location.href = 'index.html';
        return;
    }

    currentUser = JSON.parse(userStr);
    
    // Initialize page
    initializePage();
    loadAttendanceRecords();
    updateStats();
    displayAttendanceHistory();
    populateMonthFilter();
    
    // Load face detection models
    await loadModels();
    
    // Set up event listeners
    setupEventListeners();
});

function initializePage() {
    // Update user name
    document.getElementById('userName').textContent = currentUser.name;
    
    // Update current date
    const dateElement = document.getElementById('currentDate');
    const today = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    dateElement.textContent = today.toLocaleDateString('en-US', options);
    
    // Initialize video and canvas
    video = document.getElementById('video');
    canvas = document.getElementById('overlay');
}

async function loadModels() {
    const loadingOverlay = document.getElementById('loadingOverlay');
    loadingOverlay.style.display = 'flex';
    
    try {
        const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/';
        
        await Promise.all([
            faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
            faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
            faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
            faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL)
        ]);
        
        modelsLoaded = true;
        console.log('Face detection models loaded successfully');
    } catch (error) {
        console.error('Error loading models:', error);
        showMessage('Error loading face detection models. Please refresh the page.', 'error');
    } finally {
        loadingOverlay.style.display = 'none';
    }
}

function setupEventListeners() {
    // Start camera button
    document.getElementById('startCamera').addEventListener('click', startCamera);
    
    // Mark attendance button
    document.getElementById('markAttendance').addEventListener('click', markAttendance);
    
    // Logout button
    document.getElementById('logoutBtn').addEventListener('click', logout);
    
    // Month filter
    document.getElementById('monthFilter').addEventListener('change', displayAttendanceHistory);
}

async function startCamera() {
    if (!modelsLoaded) {
        showMessage('Face detection models are still loading. Please wait...', 'error');
        return;
    }

    const startBtn = document.getElementById('startCamera');
    const markBtn = document.getElementById('markAttendance');
    const statusDiv = document.getElementById('cameraStatus');
    
    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: { 
                width: { ideal: 640 },
                height: { ideal: 480 },
                facingMode: 'user'
            },
            audio: false
        });
        
        video.srcObject = stream;
        
        video.addEventListener('loadedmetadata', () => {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
        });
        
        await video.play();
        
        statusDiv.textContent = 'Camera active - Detecting faces...';
        statusDiv.style.background = 'rgba(16, 185, 129, 0.8)';
        startBtn.disabled = true;
        markBtn.disabled = false;
        
        // Start face detection
        startFaceDetection();
        
    } catch (error) {
        console.error('Error accessing camera:', error);
        statusDiv.textContent = 'Error accessing camera';
        statusDiv.style.background = 'rgba(239, 68, 68, 0.8)';
        showMessage('Unable to access camera. Please check permissions.', 'error');
    }
}

function startFaceDetection() {
    const ctx = canvas.getContext('2d');
    const statusDiv = document.getElementById('cameraStatus');
    
    faceDetectionInterval = setInterval(async () => {
        if (!video.paused && !video.ended) {
            const detections = await faceapi.detectAllFaces(
                video,
                new faceapi.TinyFaceDetectorOptions()
            ).withFaceLandmarks().withFaceExpressions();
            
            // Clear previous drawings
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            if (detections.length > 0) {
                // Resize detections to match video dimensions
                const resizedDetections = faceapi.resizeResults(detections, {
                    width: video.videoWidth,
                    height: video.videoHeight
                });
                
                // Draw detections
                resizedDetections.forEach(detection => {
                    const box = detection.detection.box;
                    
                    // Draw bounding box
                    ctx.strokeStyle = '#10b981';
                    ctx.lineWidth = 3;
                    ctx.strokeRect(box.x, box.y, box.width, box.height);
                    
                    // Draw face landmarks
                    const landmarks = detection.landmarks;
                    ctx.fillStyle = '#10b981';
                    landmarks.positions.forEach(point => {
                        ctx.beginPath();
                        ctx.arc(point.x, point.y, 2, 0, 2 * Math.PI);
                        ctx.fill();
                    });
                    
                    // Display expression
                    const expressions = detection.expressions;
                    const maxExpression = Object.keys(expressions).reduce((a, b) => 
                        expressions[a] > expressions[b] ? a : b
                    );
                    
                    ctx.fillStyle = '#10b981';
                    ctx.font = '16px Arial';
                    ctx.fillText(
                        maxExpression.charAt(0).toUpperCase() + maxExpression.slice(1),
                        box.x,
                        box.y - 10
                    );
                });
                
                statusDiv.textContent = `${detections.length} face(s) detected`;
            } else {
                statusDiv.textContent = 'No face detected - Please face the camera';
            }
        }
    }, 100);
}

async function markAttendance() {
    const markBtn = document.getElementById('markAttendance');
    markBtn.disabled = true;
    
    try {
        // Detect face
        const detections = await faceapi.detectAllFaces(
            video,
            new faceapi.TinyFaceDetectorOptions()
        ).withFaceLandmarks();
        
        if (detections.length === 0) {
            showMessage('No face detected. Please position yourself in front of the camera.', 'error');
            markBtn.disabled = false;
            return;
        }
        
        if (detections.length > 1) {
            showMessage('Multiple faces detected. Please ensure only you are in the frame.', 'error');
            markBtn.disabled = false;
            return;
        }
        
        // Check if already marked today
        const today = new Date().toDateString();
        const alreadyMarked = attendanceRecords.some(record => {
            const recordDate = new Date(record.date).toDateString();
            return recordDate === today;
        });
        
        if (alreadyMarked) {
            showMessage('Attendance already marked for today!', 'error');
            markBtn.disabled = false;
            return;
        }
        
        // Mark attendance
        const attendanceRecord = {
            id: generateId(),
            userId: currentUser.id,
            date: new Date().toISOString(),
            status: 'present',
            faceDetected: true
        };
        
        attendanceRecords.push(attendanceRecord);
        saveAttendanceRecords();
        updateStats();
        displayAttendanceHistory();
        
        showMessage('Attendance marked successfully! ✓', 'success');
        
        // Stop camera after marking
        setTimeout(() => {
            stopCamera();
        }, 2000);
        
    } catch (error) {
        console.error('Error marking attendance:', error);
        showMessage('Error marking attendance. Please try again.', 'error');
        markBtn.disabled = false;
    }
}

function stopCamera() {
    if (video.srcObject) {
        const stream = video.srcObject;
        const tracks = stream.getTracks();
        tracks.forEach(track => track.stop());
        video.srcObject = null;
    }
    
    if (faceDetectionInterval) {
        clearInterval(faceDetectionInterval);
    }
    
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const statusDiv = document.getElementById('cameraStatus');
    statusDiv.textContent = 'Camera stopped';
    statusDiv.style.background = 'rgba(0, 0, 0, 0.7)';
    
    document.getElementById('startCamera').disabled = false;
    document.getElementById('markAttendance').disabled = true;
}

function loadAttendanceRecords() {
    const allRecords = JSON.parse(localStorage.getItem('attendanceRecords')) || [];
    attendanceRecords = allRecords.filter(record => record.userId === currentUser.id);
}

function saveAttendanceRecords() {
    const allRecords = JSON.parse(localStorage.getItem('attendanceRecords')) || [];
    const otherRecords = allRecords.filter(record => record.userId !== currentUser.id);
    const updatedRecords = [...otherRecords, ...attendanceRecords];
    localStorage.setItem('attendanceRecords', JSON.stringify(updatedRecords));
}

function updateStats() {
    const totalDays = attendanceRecords.length;
    const presentDays = attendanceRecords.filter(r => r.status === 'present').length;
    const percentage = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0;
    
    // Animate numbers
    animateValue('totalDays', 0, totalDays, 1000);
    animateValue('presentDays', 0, presentDays, 1000);
    animateValue('attendancePercentage', 0, percentage, 1000, '%');
}

function animateValue(id, start, end, duration, suffix = '') {
    const element = document.getElementById(id);
    const range = end - start;
    const increment = range / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
            current = end;
            clearInterval(timer);
        }
        element.textContent = Math.round(current) + suffix;
    }, 16);
}

function displayAttendanceHistory() {
    const historyContainer = document.getElementById('attendanceHistory');
    const monthFilter = document.getElementById('monthFilter').value;
    
    let filteredRecords = [...attendanceRecords].sort((a, b) => 
        new Date(b.date) - new Date(a.date)
    );
    
    // Filter by month if not "all"
    if (monthFilter !== 'all') {
        filteredRecords = filteredRecords.filter(record => {
            const recordMonth = new Date(record.date).getMonth() + 1;
            const recordYear = new Date(record.date).getFullYear();
            const [filterYear, filterMonth] = monthFilter.split('-').map(Number);
            return recordMonth === filterMonth && recordYear === filterYear;
        });
    }
    
    if (filteredRecords.length === 0) {
        historyContainer.innerHTML = '<p class="no-records">No attendance records found</p>';
        return;
    }
    
    historyContainer.innerHTML = filteredRecords.map(record => {
        const date = new Date(record.date);
        const dateStr = date.toLocaleDateString('en-US', { 
            weekday: 'short',
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        });
        const timeStr = date.toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        
        return `
            <div class="attendance-item">
                <div>
                    <div class="attendance-date">${dateStr}</div>
                    <div class="attendance-time">${timeStr}</div>
                </div>
                <div class="attendance-badge present">Present</div>
            </div>
        `;
    }).join('');
}

function populateMonthFilter() {
    const monthFilter = document.getElementById('monthFilter');
    const months = new Set();
    
    attendanceRecords.forEach(record => {
        const date = new Date(record.date);
        const monthYear = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        months.add(monthYear);
    });
    
    // Convert to array and sort
    const sortedMonths = Array.from(months).sort().reverse();
    
    sortedMonths.forEach(monthYear => {
        const [year, month] = monthYear.split('-');
        const date = new Date(year, month - 1);
        const monthName = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        
        const option = document.createElement('option');
        option.value = monthYear;
        option.textContent = monthName;
        monthFilter.appendChild(option);
    });
}

function showMessage(message, type) {
    const messageDiv = document.getElementById('attendanceMessage');
    messageDiv.textContent = message;
    messageDiv.className = `attendance-message ${type}`;
    
    setTimeout(() => {
        messageDiv.className = 'attendance-message';
    }, 5000);
}

function logout() {
    // Stop camera if running
    stopCamera();
    
    // Clear current user
    localStorage.removeItem('currentUser');
    
    // Redirect to login
    window.location.href = 'index.html';
}

function generateId() {
    return 'record_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// Clean up on page unload
window.addEventListener('beforeunload', () => {
    stopCamera();
});
