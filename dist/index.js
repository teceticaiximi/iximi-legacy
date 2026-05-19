"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const uuid_1 = require("uuid");
const qrcode_1 = __importDefault(require("qrcode"));
const path_1 = __importDefault(require("path"));
const app = (0, express_1.default)();
const PORT = 3000;
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use(express_1.default.static('public'));
app.set('view engine', 'ejs');
app.set('views', path_1.default.join(__dirname, '../views'));
const textiles = [];
app.get('/', (req, res) => {
    res.sendFile(path_1.default.join(__dirname, '../public/index.html'));
});
app.get('/dashboard', (req, res) => {
    res.render('dashboard', { textiles: textiles.slice(-10) });
});
app.post('/api/textiles/register', async (req, res) => {
    try {
        const { artisanName, community, textileType } = req.body;
        if (!artisanName || !community || !textileType) {
            return res.status(400).json({ error: 'Faltan campos requeridos' });
        }
        const textileId = (0, uuid_1.v4)();
        const verificationUrl = `http://localhost:${PORT}/verify/${textileId}`;
        const qrData = JSON.stringify({ id: textileId, url: verificationUrl });
        const qrBase64 = await qrcode_1.default.toDataURL(qrData, {
            width: 300,
            margin: 2,
            color: { dark: '#1a472a', light: '#ffffff' }
        });
        textiles.unshift({
            id: textileId,
            artisanName,
            community,
            textileType,
            qr: qrBase64,
            verificationUrl,
            createdAt: new Date().toISOString()
        });
        res.json({ success: true, textileId, qr: qrBase64, verificationUrl });
    }
    catch (error) {
        res.status(500).json({ error: 'Error interno' });
    }
});
app.get('/api/textiles/stats', (req, res) => {
    const uniqueArtisans = new Set(textiles.map(t => t.artisanName));
    res.json({ totalTextiles: textiles.length, totalArtisans: uniqueArtisans.size });
});
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', textiles: textiles.length, uptime: process.uptime() });
});
app.listen(PORT, () => {
    console.log('\n========================================');
    console.log('🪡 IXIMI Legacy - EN EJECUCIÓN');
    console.log('========================================');
    console.log(`📍 http://localhost:${PORT}`);
    console.log(`📊 Dashboard: http://localhost:${PORT}/dashboard`);
    console.log('========================================\n');
});
