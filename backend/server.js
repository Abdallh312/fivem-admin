require('dotenv').config();
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const { Rcon } = require('rcon-client');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';
const RCON_PASSWORD = process.env.FIVEM_RCON_PASSWORD; // Keep RCON password secure in backend

// --- Serve Static Frontend ---
// Point Express to the frontend build directory
app.use(express.static(path.join(__dirname, '../frontend/dist')));

// --- Authentication ---
app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    if (username === process.env.ADMIN_USERNAME && password === process.env.ADMIN_PASSWORD) {
        const token = jwt.sign({ username, role: 'admin' }, JWT_SECRET, { expiresIn: '24h' });
        res.json({ token });
    } else {
        res.status(401).json({ error: 'Invalid credentials' });
    }
});

const verifyToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) return res.status(401).json({ error: 'Access denied' });
    
    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: 'Invalid token' });
        req.user = user;
        next();
    });
};

// --- Dynamic FiveM Server Actions ---

const executeRconCommand = async (ip, port, password, command) => {
    const activePassword = password || RCON_PASSWORD;
    if (!activePassword || activePassword === 'your_rcon_password_here') {
        throw new Error('RCON password is not configured. Please enter it in the connection screen or .env file.');
    }

    const rcon = new Rcon({
        host: ip,
        port: parseInt(port),
        password: activePassword,
    });

    try {
        await rcon.connect();
        const response = await rcon.send(command);
        await rcon.end();
        return response;
    } catch (error) {
        throw new Error(`RCON Connection Failed to ${ip}:${port}: ${error.message}`);
    }
};

app.post('/api/server/connect', verifyToken, async (req, res) => {
    const { ip, port } = req.body;
    if (!ip || !port) return res.status(400).json({ error: 'Missing IP or Port' });

    try {
        // Fetch server info to verify connection
        const infoRes = await axios.get(`http://${ip}:${port}/info.json`, { timeout: 5000 });
        const playersRes = await axios.get(`http://${ip}:${port}/players.json`, { timeout: 5000 });
        
        res.json({ 
            success: true, 
            info: infoRes.data,
            players: playersRes.data 
        });
    } catch (error) {
        console.error("Connection failed:", error.message);
        res.status(500).json({ error: "Failed to connect to FiveM server. Check IP and Port." });
    }
});

app.post('/api/server/players', verifyToken, async (req, res) => {
    const { ip, port } = req.body;
    if (!ip || !port) return res.status(400).json({ error: 'Missing IP or Port' });

    try {
        const response = await axios.get(`http://${ip}:${port}/players.json`, { timeout: 5000 });
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch players." });
    }
});

app.post('/api/server/kick', verifyToken, async (req, res) => {
    const { ip, port, rconPassword, playerId, reason } = req.body;
    if (!ip || !port || !playerId || !reason) return res.status(400).json({ error: 'Missing parameters' });
    
    try {
        const result = await executeRconCommand(ip, port, rconPassword, `clientkick ${playerId} "${reason}"`);
        res.json({ success: true, message: result });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/server/announce', verifyToken, async (req, res) => {
    const { ip, port, rconPassword, message } = req.body;
    if (!ip || !port || !message) return res.status(400).json({ error: 'Missing parameters' });
    
    try {
        const result = await executeRconCommand(ip, port, rconPassword, `say [Admin Announcement]: ${message}`);
        res.json({ success: true, message: result });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/server/action', verifyToken, async (req, res) => {
    const { ip, port, rconPassword, command } = req.body;
    if (!ip || !port || !command) return res.status(400).json({ error: 'Missing parameters' });
    
    try {
        const result = await executeRconCommand(ip, port, rconPassword, command);
        res.json({ success: true, message: result });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Catch-all handler for React Router
app.get(/^(.*)$/, (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
});

app.listen(PORT, () => {
    console.log(`Unified Server running on http://localhost:${PORT}`);
});
