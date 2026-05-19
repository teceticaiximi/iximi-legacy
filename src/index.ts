import express from 'express';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import QRCode from 'qrcode';
import path from 'path';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../views'));

const textiles: any[] = [];

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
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
    
    const textileId = uuidv4();
    const verificationUrl = `http://localhost:${PORT}/verify/${textileId}`;
    const qrData = JSON.stringify({ id: textileId, url: verificationUrl });
    const qrBase64 = await QRCode.toDataURL(qrData, {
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
  } catch (error) {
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
