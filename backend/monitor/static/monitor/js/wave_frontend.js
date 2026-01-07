// Frontend: MediaPipe Hands (wave) + Face Detection (absence) + WebSocket

// --- Element Getters ---
const videoElement = document.getElementById('input_video');
const canvasElement = document.getElementById('output_canvas');
const canvasCtx = canvasElement.getContext('2d');
const statusText = document.getElementById('status_text');

// --- 1. Face Detection Model ---
const faceDetection = new FaceDetection({
    locateFile: (file) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/face_detection/${file}`;
    }
});
faceDetection.setOptions({
    model: 'short', // 'short' is for 0-2 meters
    minDetectionConfidence: 0.5
});

// Face detection state
let isFaceVisible = false;
let lastFaceSeenTime = performance.now();
let noFaceAlertTriggered = false;
const FACE_ABSENCE_TIMEOUT_MS = 3000; // 3 seconds
const FACE_ALERT_COOLDOWN_MS = 10000;  // 10 seconds
let lastNoFaceAlertTime = 0;


// --- 2. Hand Gesture Model ---
const hands = new Hands({
    locateFile: (file) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
    }
});
hands.setOptions({
    maxNumHands: 1,
    modelComplexity: 1,
    minDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5
});

// Wave detection state
const MAX_HISTORY = 15;
const MIN_AMPLITUDE = 0.015;
const WAVE_SIGN_CHANGES = 2;
const COOLDOWN_MS = 700;
let xHistory = [];
let tHistory = [];
let lastDetected = 0;


// --- 3. Camera & Main Loop ---
const camera = new Camera(videoElement, {
    onFrame: async () => {
        // Send the frame to both models
        await hands.send({ image: videoElement });
        await faceDetection.send({ image: videoElement });
    },
    width: 640,
    height: 480
});

// --- 4. Result Callbacks ---

// This is the HANDS callback
function onResults(results) {
    // Base draw
    canvasCtx.save();
    canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);
    canvasCtx.drawImage(results.image, 0, 0, canvasElement.width, canvasElement.height);

    // --- Hand Logic ---
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        // Get wrist position (landmark 0)
        const wrist = results.multiHandLandmarks[0][0];

        // Add normalized x position to history
        addSample(wrist.x);

        // Check for wave
        if (detectWave()) {
            // visual feedback
            canvasCtx.save();
            canvasCtx.font = '48px Arial';
            canvasCtx.fillStyle = 'lime';
            canvasCtx.fillText('Hi! 👋', 20, 60);
            canvasCtx.restore();

            // send "wave" event to server
            const payload = { type: 'wave_detected', confidence: 1.0 };
            try { ws.send(JSON.stringify(payload)); } catch (e) { console.warn('ws send failed', e); }

            // 🔊 play 'hello' voice
            const audio = new Audio('/static/monitor/audio/hello.mp3');
            audio.play().catch(err => console.warn('Audio play failed:', err));

            // show text box
            try { showSpeechBox('Hey, I can see you.', 3000); } catch (e) { /* ignore */ }
        }

        // Draw hand landmarks
        for (const landmarks of results.multiHandLandmarks) {
            drawConnectors(canvasCtx, landmarks, HAND_CONNECTIONS,
                { color: '#1900ffff', lineWidth: 5 });
            drawLandmarks(canvasCtx, landmarks,
                { color: '#FF0000', lineWidth: 2 });
        }
    }

    // --- Face Absence Logic (runs every frame) ---
    const now = performance.now();
    if (!isFaceVisible) {
        // Face is NOT visible. Check if it's been gone long enough.
        if (now - lastFaceSeenTime > FACE_ABSENCE_TIMEOUT_MS) {

            // Check if we haven't triggered this "absence" event yet
            // AND check if we are not in the global cooldown period
            if (!noFaceAlertTriggered && (now - lastNoFaceAlertTime > FACE_ALERT_COOLDOWN_MS)) {

                // --- TRIGGER THE "NO FACE" ACTION ---
                console.log("No face detected for " + FACE_ABSENCE_TIMEOUT_MS + "ms");

                // 🔊 Play your "come back" audio
                const audio = new Audio('/static/monitor/audio/Where.mp3');
                audio.play().catch(err => console.warn('Audio play failed:', err));

                // Show text box
                try { showSpeechBox('Hey, where did you go?', 3000); } catch (e) { /* ignore */ }

                // *** NEW LOGIC ADDED HERE ***
                // send "face_absent" event to server
                const payload = { type: 'face_absent', notes: `No face for ${FACE_ABSENCE_TIMEOUT_MS}ms` };
                try { ws.send(JSON.stringify(payload)); } catch (e) { console.warn('ws send failed', e); }
                // *** END OF NEW LOGIC ***

                // Set flags
                noFaceAlertTriggered = true; // Mark as triggered for this absence
                lastNoFaceAlertTime = now;   // Start global cooldown
            }
        }
    }

    canvasCtx.restore();
}

// This is the FACE callback
function onFaceResults(results) {
    if (results.detections && results.detections.length > 0) {
        // Face IS detected
        isFaceVisible = true;
        lastFaceSeenTime = performance.now();
        noFaceAlertTriggered = false; // Reset the trigger
    } else {
        // Face IS NOT detected
        isFaceVisible = false;
    }
}

// Wire up the callbacks
hands.onResults(onResults);
faceDetection.onResults(onFaceResults);


// --- 5. Controls & UI Functions ---

statusText.textContent = 'Ready';

async function startCamera() {
    const startBtn = document.getElementById('start_btn');
    const stopBtn = document.getElementById('stop_btn');
    try {
        await camera.start();
        statusText.textContent = 'Camera started';
        if (startBtn) startBtn.disabled = true;
        if (stopBtn) stopBtn.disabled = false;
        lastFaceSeenTime = performance.now(); // Reset on start
    } catch (error) {
        console.error('Error starting camera:', error);
        statusText.textContent = 'Camera error: ' + (error && error.message ? error.message : error);
    }
}

function stopCamera() {
    const startBtn = document.getElementById('start_btn');
    const stopBtn = document.getElementById('stop_btn');
    try {
        if (camera && typeof camera.stop === 'function') camera.stop();
        statusText.textContent = 'Camera stopped';

        // clear histories for both detectors
        xHistory = [];
        tHistory = [];
        isFaceVisible = false;
        noFaceAlertTriggered = false;
        lastFaceSeenTime = 0;
        lastNoFaceAlertTime = 0;

        // clear canvas
        canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);
        if (startBtn) startBtn.disabled = false;
        if (stopBtn) stopBtn.disabled = true;
    } catch (error) {
        console.error('Error stopping camera:', error);
        statusText.textContent = 'Stop error: ' + (error && error.message ? error.message : error);
    }
}

// Wire buttons
document.addEventListener('DOMContentLoaded', () => {
    const startBtn = document.getElementById('start_btn');
    const stopBtn = document.getElementById('stop_btn');
    if (startBtn) startBtn.addEventListener('click', startCamera);
    if (stopBtn) stopBtn.addEventListener('click', stopCamera);
    // initial state
    if (startBtn) startBtn.disabled = false;
    if (stopBtn) stopBtn.disabled = true;
});

// Show a temporary speech/text box message
function showSpeechBox(text, duration = 3000) {
    try {
        const box = document.getElementById('speech_box');
        if (!box) return;
        box.textContent = text;
        box.style.display = 'block';
        box.style.opacity = '1'; // fade in

        setTimeout(() => {
            // fade out
            box.style.transition = 'opacity 300ms ease';
            box.style.opacity = '0';
            setTimeout(() => { box.style.display = 'none'; box.style.transition = ''; }, 300);
        }, duration);
    } catch (e) {
        console.warn('showSpeechBox error', e);
    }
}

// --- 6. WebSocket to Backend ---
const WS_URL = (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws/monitor/';
const ws = new WebSocket(WS_URL);
ws.onopen = () => { statusText.textContent = 'WebSocket connected'; };
ws.onclose = () => { statusText.textContent = 'WebSocket closed'; };
ws.onerror = (e) => { console.error(e); statusText.textContent = 'WebSocket error'; };
ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.type === 'wave_ack') {
        console.log('Server ack (wave):', msg);
    } else if (msg.type === 'face_absent_ack') { // Handle new ack
        console.log('Server ack (face absent):', msg);
    }
};


// --- 7. Wave Detection Helper Functions ---
function addSample(x) {
    const t = performance.now();
    xHistory.push(x);
    tHistory.push(t);
    if (xHistory.length > MAX_HISTORY) {
        xHistory.shift();
        tHistory.shift();
    }
}

function detectWave() {
    const now = performance.now();
    if (now - lastDetected < COOLDOWN_MS) return false;
    if (xHistory.length < 6) return false;

    const dx = [];
    for (let i = 1; i < xHistory.length; i++) {
        dx.push(xHistory[i] - xHistory[i - 1]);
    }

    // significant diffs
    const significant = dx.map(d => Math.abs(d) > MIN_AMPLITUDE);
    if (!significant.some(s => s)) return false;

    // Filter only significant differences and get their signs
    const significantDx = dx.filter((d, i) => significant[i]);
    const signs = significantDx.map(d => Math.sign(d));

    // Count sign changes
    let signChanges = 0;
    for (let i = 1; i < signs.length; i++) {
        if (signs[i] !== signs[i - 1]) signChanges++;
    }

    if (signChanges >= WAVE_SIGN_CHANGES) {
        lastDetected = performance.now();
        return true;
    }
    return false;
}