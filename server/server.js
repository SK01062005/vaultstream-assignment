require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const crypto = require('crypto');

// --- CONFIGURATION ---
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.use(cors());
app.use(express.json());

// --- DATABASE ---
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/vaultstream';
mongoose.connect(MONGO_URI)
    .then(() => console.log(">> SECURE CONNECTION ESTABLISHED: DATABASE"))
    .catch(err => console.error("!! DATABASE ERROR !!", err));

// --- DATA MODEL (VaultStream 2.0 Schema) ---
const VideoSchema = new mongoose.Schema({
    filename: String,
    originalName: String,
    size: Number,
    mimeType: String,
    status: { type: String, default: 'Queued' },
    riskLevel: { type: String, default: 'Scanning...' },
    
    // FORENSICS DATA
    integrityHash: String,
    chainOfCustodyId: String,
    deepfakeScore: Number,     // 0-100%
    tamperingProb: Number,     // 0-100%
    metadata: {
        device: String,
        resolution: String,
        fps: Number,
        gps: String
    },
    detectedTags: [String],
    uploadDate: { type: Date, default: Date.now }
});

const Video = mongoose.model('Video', VideoSchema);

// --- FILE STORAGE ---
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = './uploads';
        if (!fs.existsSync(dir)) fs.mkdirSync(dir);
        cb(null, dir);
    },
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// --- ROUTES ---

// 1. UPLOAD & START "AI FORENSICS"
app.post('/upload', upload.single('video'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

        // Generate SHA-256 Hash
        const fileSignature = req.file.filename + Date.now().toString();
        const hash = crypto.createHash('sha256').update(fileSignature).digest('hex');
        const evidenceID = 'EVID-' + crypto.randomBytes(4).toString('hex').toUpperCase();

        const newVideo = new Video({ 
            filename: req.file.filename,
            originalName: req.file.originalname,
            size: req.file.size,
            mimeType: req.file.mimetype,
            integrityHash: hash,
            chainOfCustodyId: evidenceID,
            deepfakeScore: 0,
            tamperingProb: 0,
            metadata: { device: 'Analyzing...', resolution: '...', fps: 0, gps: '...' },
            detectedTags: []
        });
        await newVideo.save();

        // START MOCK AI PROCESSING
        let progress = 0;
        const interval = setInterval(async () => {
            progress += 20;
            io.emit('audit_progress', { id: newVideo._id, progress });

            if (progress === 100) {
                clearInterval(interval);
                
                // MOCK FORENSIC RESULTS
                const isSafe = Math.random() > 0.4; 
                newVideo.status = 'Forensics Complete';
                newVideo.riskLevel = isSafe ? 'SAFE' : 'THREAT DETECTED';
                newVideo.deepfakeScore = isSafe ? Math.floor(Math.random() * 15) : Math.floor(Math.random() * 40 + 50);
                newVideo.tamperingProb = Math.floor(Math.random() * 20);
                
                const devices = ['iPhone 14 Pro', 'Sony A7S III', 'CCTV-Cam-04', 'BodyCam-X2', 'Pixel 8'];
                newVideo.metadata = {
                    device: devices[Math.floor(Math.random() * devices.length)],
                    resolution: ['1920x1080', '3840x2160', '1280x720'][Math.floor(Math.random() * 3)],
                    fps: [30, 60, 24][Math.floor(Math.random() * 3)],
                    gps: '13.0827° N, 80.2707° E'
                };
                
                await newVideo.save();
                io.emit('audit_complete', newVideo);
            }
        }, 1000);

        res.json(newVideo);
    } catch (err) {
        res.status(500).json({ error: 'Upload failed' });
    }
});

// 2. VIDEO STREAMING
app.get('/stream/:filename', (req, res) => {
    const filePath = path.join(__dirname, 'uploads', req.params.filename);
    if (!fs.existsSync(filePath)) return res.status(404).send('File not found');

    const stat = fs.statSync(filePath);
    const fileSize = stat.size;
    const range = req.headers.range;

    if (range) {
        const parts = range.replace(/bytes=/, "").split("-");
        const start = parseInt(parts[0], 10);
        const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
        const chunksize = (end - start) + 1;
        const file = fs.createReadStream(filePath, { start, end });
        const head = {
            'Content-Range': `bytes ${start}-${end}/${fileSize}`,
            'Accept-Ranges': 'bytes',
            'Content-Length': chunksize,
            'Content-Type': 'video/mp4',
        };
        res.writeHead(206, head);
        file.pipe(res);
    } else {
        res.writeHead(200, { 'Content-Length': fileSize, 'Content-Type': 'video/mp4' });
        fs.createReadStream(filePath).pipe(res);
    }
});

// 3. GET VIDEOS
app.get('/videos', async (req, res) => {
    const videos = await Video.find().sort({ uploadDate: -1 });
    res.json(videos);
});

// 4. DELETE VIDEO
app.delete('/videos/:id', async (req, res) => {
    try {
        const video = await Video.findById(req.params.id);
        if (!video) return res.status(404).json({ error: 'Evidence not found' });

        const filePath = path.join(__dirname, 'uploads', video.filename);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

        await Video.findByIdAndDelete(req.params.id);
        io.emit('audit_log', `⚠️ EVIDENCE PURGED: ${video.filename}`);
        res.json({ message: 'Evidence purged successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Purge failed' });
    }
});

server.listen(5000, () => console.log(">> VAULTSTREAM SERVER ONLINE: PORT 5000"));